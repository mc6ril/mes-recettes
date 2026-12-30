import {
  collection,
  type DocumentSnapshot,
  deleteField,
  doc,
  FieldPath,
  type Firestore,
  getDoc,
  getDocsFromServer,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { confirmed } from '@/adapters/firestore/documents/confirmed';
import type { StoredDocument } from '@/adapters/firestore/documents/documents';
import { codeOf, toSyncFailure } from '@/adapters/firestore/documents/firestoreErrors';
import type { SyncMonitor } from '@/adapters/firestore/sync/SyncMonitor';
import type {
  Friend,
  FriendGatewayInterface,
  FriendInvitation,
  NewFriendInvitation,
  SentRequest,
  SharedChanges,
  SharingHousehold,
} from '@/core/friends/interface';
import type { KitchenLanguage } from '@/core/language/interface';
import { ReceivedRecipes } from '@/core/recipe-storage/ReceivedRecipes';
import { type AppError, fail, ok, type Result } from '@/core/shared/errors';

const MAX_RECEIVED = 20;

const ENDED_CODES = ['permission-denied', 'not-found'];

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

const toFriend = (document: StoredDocument, language: KitchenLanguage): Friend => ({
  id: document.id,
  name: text(document.get('name')),
  recipes: new ReceivedRecipes(document.get('recipes'), language).recipes,
  awaiting: document.get('awaiting') === true,
  invitation: text(document.get('invitation')),
});

const dateOf = (value: unknown): string | null =>
  value instanceof Timestamp ? value.toDate().toISOString() : null;

const toInvitation = (document: DocumentSnapshot): FriendInvitation | null => {
  const expiresAt = dateOf(document.get('expiresAt'));
  if (expiresAt === null) {
    return null;
  }
  return {
    token: document.id,
    householdId: text(document.get('householdId')),
    householdName: text(document.get('householdName')),
    email: text(document.get('email')) || null,
    expiresAt,
    usedBy: document.get('usedBy') === null ? null : text(document.get('usedBy')),
  };
};

const toSentRequest = (document: StoredDocument): SentRequest => ({
  token: document.id,
  email: text(document.get('email')),
  expiresAt: dateOf(document.get('expiresAt')) ?? '',
});

const recipeFields = (changes: SharedChanges): [FieldPath, unknown][] =>
  [...changes].map(([id, content]) => [new FieldPath('recipes', id), content ?? deleteField()]);

const unlessEnded = async (write: Promise<void>): Promise<void> => {
  try {
    await write;
  } catch (error) {
    if (!ENDED_CODES.includes(codeOf(error))) {
      throw error;
    }
  }
};

const inOrder = async (steps: (() => Promise<Result<void>>)[]): Promise<Result<void>> => {
  for (const step of steps) {
    const done = await step();
    if (!done.ok) {
      return done;
    }
  }
  return ok(undefined);
};

export class FirestoreFriends implements FriendGatewayInterface {
  readonly #open: () => Firestore;
  readonly #monitor: SyncMonitor;
  readonly #language: KitchenLanguage;

  constructor(open: () => Firestore, monitor: SyncMonitor, language: KitchenLanguage) {
    this.#open = open;
    this.#monitor = monitor;
    this.#language = language;
  }

  watch(householdId: string, onChange: (friends: Friend[]) => void, onError: (error: AppError) => void) {
    const friends = new Map<string, Friend>();
    return onSnapshot(
      collection(this.#open(), 'households', householdId, 'friends'),
      (snapshot) => {
        for (const { type, doc: document } of snapshot.docChanges()) {
          if (type === 'removed') {
            friends.delete(document.id);
          } else {
            friends.set(document.id, toFriend(document, this.#language));
          }
        }
        onChange([...friends.values()]);
      },
      (error) => onError(toSyncFailure(error).error),
    );
  }

  watchReceived(
    email: string,
    onChange: (received: FriendInvitation[]) => void,
    onError: (error: AppError) => void,
  ) {
    return onSnapshot(
      query(
        collection(this.#open(), 'friendInvitations'),
        where('email', '==', email),
        where('usedBy', '==', null),
        limit(MAX_RECEIVED),
      ),
      ({ docs }) => onChange(docs.map(toInvitation).filter((invitation) => invitation !== null)),
      (error) => onError(toSyncFailure(error).error),
    );
  }

  watchSent(
    householdId: string,
    onChange: (sent: SentRequest[]) => void,
    onError: (error: AppError) => void,
  ) {
    return onSnapshot(
      collection(this.#open(), 'households', householdId, 'friendRequests'),
      ({ docs }) => onChange(docs.map(toSentRequest)),
      (error) => onError(toSyncFailure(error).error),
    );
  }

  createInvitation({
    token,
    expiresAt: expiry,
    email,
    ...invitation
  }: NewFriendInvitation): Promise<Result<void>> {
    const expiresAt = Timestamp.fromDate(new Date(expiry));
    const fields = { ...invitation, createdAt: serverTimestamp(), expiresAt, usedBy: null };
    return confirmed(() => {
      if (email === null) {
        return setDoc(this.#invitation(token), fields);
      }
      const batch = writeBatch(this.#open());
      batch.set(this.#invitation(token), { ...fields, email });
      batch.set(this.#sentRequest(invitation.householdId, token), { email, expiresAt });
      return batch.commit();
    });
  }

  withdraw(householdId: string, token: string): Promise<Result<void>> {
    return confirmed(() => {
      const batch = writeBatch(this.#open());
      batch.delete(this.#invitation(token));
      batch.delete(this.#sentRequest(householdId, token));
      return batch.commit();
    });
  }

  async readInvitation(token: string): Promise<Result<FriendInvitation | null>> {
    try {
      return ok(toInvitation(await getDoc(this.#invitation(token))));
    } catch (error) {
      return toSyncFailure(error);
    }
  }

  async accept(
    { token, householdId, householdName, email }: FriendInvitation,
    { id, name, contents }: SharingHousehold,
  ): Promise<Result<void>> {
    const accepted = await confirmed(() => {
      const batch = writeBatch(this.#open());
      if (email === null) {
        batch.update(this.#invitation(token), { usedBy: id });
      } else {
        batch.update(this.#invitation(token), { usedBy: id, email: deleteField() });
        batch.delete(this.#sentRequest(householdId, token));
      }
      batch.set(this.#friend(householdId, id), {
        name,
        recipes: Object.fromEntries(contents),
        awaiting: true,
        invitation: token,
      });
      batch.set(this.#friend(id, householdId), {
        name: householdName,
        recipes: {},
        awaiting: false,
        invitation: token,
      });
      return batch.commit();
    });
    return !accepted.ok && accepted.error.code === 'sync-permission-denied'
      ? fail('invitation-used')
      : accepted;
  }

  answer(friendId: string, { id, name, contents }: SharingHousehold): Result<void> {
    return this.#monitor.track(() => {
      const batch = writeBatch(this.#open());
      batch.update(this.#friend(friendId, id), 'name', name, ...recipeFields(contents).flat());
      batch.update(this.#friend(id, friendId), { awaiting: false });
      return unlessEnded(batch.commit());
    });
  }

  send(friendId: string, householdId: string, changes: SharedChanges): Result<void> {
    const [first, ...others] = recipeFields(changes);
    return first
      ? this.#monitor.track(() =>
          unlessEnded(updateDoc(this.#friend(friendId, householdId), ...first, ...others.flat())),
        )
      : ok(undefined);
  }

  end(householdId: string, friendId: string): Promise<Result<void>> {
    return confirmed(() => {
      const batch = writeBatch(this.#open());
      batch.delete(this.#friend(householdId, friendId));
      batch.delete(this.#friend(friendId, householdId));
      return batch.commit();
    });
  }

  async endAll(householdId: string): Promise<Result<void>> {
    try {
      const home = this.#household(householdId);
      const [friends, requests] = await Promise.all([
        getDocsFromServer(collection(home, 'friends')),
        getDocsFromServer(collection(home, 'friendRequests')),
      ]);
      return await inOrder([
        ...friends.docs.map(
          ({ id }) =>
            () =>
              this.end(householdId, id),
        ),
        ...requests.docs.map(
          ({ id }) =>
            () =>
              this.withdraw(householdId, id),
        ),
      ]);
    } catch (error) {
      return toSyncFailure(error);
    }
  }

  async forget(email: string): Promise<Result<void>> {
    try {
      const { docs } = await getDocsFromServer(
        query(collection(this.#open(), 'friendInvitations'), where('email', '==', email)),
      );
      return await inOrder(
        docs.map((document) => () => this.withdraw(text(document.get('householdId')), document.id)),
      );
    } catch (error) {
      return toSyncFailure(error);
    }
  }

  #household(id: string) {
    return doc(this.#open(), 'households', id);
  }

  #invitation(token: string) {
    return doc(this.#open(), 'friendInvitations', token);
  }

  #sentRequest(householdId: string, token: string) {
    return doc(this.#open(), 'households', householdId, 'friendRequests', token);
  }

  #friend(readerId: string, authorId: string) {
    return doc(this.#open(), 'households', readerId, 'friends', authorId);
  }
}
