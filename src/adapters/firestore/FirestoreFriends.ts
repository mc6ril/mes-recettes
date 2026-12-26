import {
  collection,
  deleteField,
  doc,
  FieldPath,
  type Firestore,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import type {
  Friend,
  FriendGatewayInterface,
  FriendInvitation,
  NewFriendInvitation,
  SharedChanges,
  SharingHousehold,
} from '@/core/amis/interface';
import { ReceivedRecipes } from '@/core/amis/ReceivedRecipes';
import { type AppError, fail, ok, type Result } from '@/core/shared/errors';
import { confirmed } from './confirmed';
import type { StoredDocument } from './documents';
import { codeOf, toSyncFailure } from './firestoreErrors';
import type { SyncMonitor } from './SyncMonitor';

const ENDED_CODES = ['permission-denied', 'not-found'];

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

const toFriend = (document: StoredDocument): Friend => ({
  id: document.id,
  name: text(document.get('name')),
  recipes: new ReceivedRecipes(document.get('recipes')).recipes,
  awaiting: document.get('awaiting') === true,
  invitation: text(document.get('invitation')),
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

export class FirestoreFriends implements FriendGatewayInterface {
  readonly #open: () => Firestore;
  readonly #monitor: SyncMonitor;

  constructor(open: () => Firestore, monitor: SyncMonitor) {
    this.#open = open;
    this.#monitor = monitor;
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
            friends.set(document.id, toFriend(document));
          }
        }
        onChange([...friends.values()]);
      },
      (error) => onError(toSyncFailure(error).error),
    );
  }

  createInvitation({ token, expiresAt, ...invitation }: NewFriendInvitation): Promise<Result<void>> {
    return confirmed(() =>
      setDoc(this.#invitation(token), {
        ...invitation,
        createdAt: serverTimestamp(),
        expiresAt: Timestamp.fromDate(new Date(expiresAt)),
        usedBy: null,
      }),
    );
  }

  async readInvitation(token: string): Promise<Result<FriendInvitation | null>> {
    try {
      const snapshot = await getDoc(this.#invitation(token));
      const expiresAt: unknown = snapshot.get('expiresAt');
      if (!snapshot.exists() || !(expiresAt instanceof Timestamp)) {
        return ok(null);
      }
      const usedBy: unknown = snapshot.get('usedBy');
      return ok({
        token,
        householdId: text(snapshot.get('householdId')),
        householdName: text(snapshot.get('householdName')),
        expiresAt: expiresAt.toDate().toISOString(),
        usedBy: usedBy === null ? null : text(usedBy),
      });
    } catch (error) {
      return toSyncFailure(error);
    }
  }

  async accept(
    { token, householdId, householdName }: FriendInvitation,
    { id, name, contents }: SharingHousehold,
  ): Promise<Result<void>> {
    const accepted = await confirmed(() => {
      const batch = writeBatch(this.#open());
      batch.update(this.#invitation(token), { usedBy: id });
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

  #invitation(token: string) {
    return doc(this.#open(), 'friendInvitations', token);
  }

  #friend(readerId: string, authorId: string) {
    return doc(this.#open(), 'households', readerId, 'friends', authorId);
  }
}
