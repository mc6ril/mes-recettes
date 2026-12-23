import {
  arrayUnion,
  collection,
  type DocumentData,
  deleteField,
  doc,
  type Firestore,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { HouseholdGatewayInterface } from '@/core/foyer/interface';
import type { Household, Invitation, Member, NewInvitation } from '@/core/foyer/model';
import { type AppError, fail, ok, type Result } from '@/core/shared/errors';
import { confirmed } from './confirmed';
import { toSyncFailure } from './firestoreErrors';

const toHousehold = (id: string, data: DocumentData): Household => ({
  id,
  name: data.name as string,
  ownerId: data.ownerId as string,
  memberIds: data.memberIds as string[],
  memberNames: data.memberNames as Record<string, string>,
});

/** Un foyer partagé passe avant celui qu'on aurait créé seul avant d'être invité. */
const preferred = (households: Household[]): Household | null =>
  [...households].sort((a, b) => b.memberIds.length - a.memberIds.length || a.id.localeCompare(b.id))[0] ??
  null;

/** Foyers dans households/{id}, liens d'invitation dans invitations/{jeton}. */
export class FirestoreHouseholds implements HouseholdGatewayInterface {
  readonly #open: () => Firestore;

  constructor(open: () => Firestore) {
    this.#open = open;
  }

  #household(id: string) {
    return doc(this.#open(), 'households', id);
  }

  #invitation(token: string) {
    return doc(this.#open(), 'invitations', token);
  }

  /**
   * Un foyer encore en attente d'envoi n'est pas annoncé : tant que le serveur ne le connaît pas, les
   * règles refusent l'accès à ses recettes. Un résultat vide du seul cache veut dire « pas encore su ».
   */
  watch(userId: string, onChange: (household: Household | null) => void, onError: (error: AppError) => void) {
    return onSnapshot(
      query(collection(this.#open(), 'households'), where('memberIds', 'array-contains', userId)),
      { includeMetadataChanges: true },
      ({ docs, empty, metadata }) => {
        const unsent = docs.some((document) => document.metadata.hasPendingWrites);
        if (!unsent && !(empty && metadata.fromCache)) {
          onChange(preferred(docs.map((document) => toHousehold(document.id, document.data()))));
        }
      },
      (error) => onError(toSyncFailure(error).error),
    );
  }

  create({ id, ...household }: Household): Promise<Result<void>> {
    return confirmed(() => setDoc(this.#household(id), { ...household, createdAt: serverTimestamp() }));
  }

  rename(householdId: string, name: string): Promise<Result<void>> {
    return confirmed(() => updateDoc(this.#household(householdId), { name }));
  }

  createInvitation({ token, expiresAt, ...invitation }: NewInvitation): Promise<Result<void>> {
    return confirmed(() =>
      setDoc(this.#invitation(token), {
        ...invitation,
        createdAt: serverTimestamp(),
        expiresAt: Timestamp.fromDate(new Date(expiresAt)),
        usedBy: null,
      }),
    );
  }

  async readInvitation(token: string): Promise<Result<Invitation | null>> {
    try {
      const snapshot = await getDoc(this.#invitation(token));
      const data = snapshot.data();
      if (!data) {
        return ok(null);
      }
      return ok({
        token,
        householdId: data.householdId as string,
        householdName: data.householdName as string,
        invitedBy: data.invitedBy as string,
        expiresAt: (data.expiresAt as Timestamp).toDate().toISOString(),
        usedBy: data.usedBy as string | null,
      });
    } catch (error) {
      return toSyncFailure(error);
    }
  }

  async acceptInvitation(invitation: Invitation, member: Member): Promise<Result<void>> {
    const accepted = await confirmed(() => {
      const batch = writeBatch(this.#open());
      batch.update(this.#invitation(invitation.token), { usedBy: member.id });
      batch.update(this.#household(invitation.householdId), {
        memberIds: arrayUnion(member.id),
        [`memberNames.${member.id}`]: member.name,
        lastInvitation: invitation.token,
      });
      return batch.commit();
    });
    // Refus des règles : invitation consommée ou expirée entre-temps.
    return !accepted.ok && accepted.error.code === 'sync-permission-denied'
      ? fail('invitation-used')
      : accepted;
  }

  removeMember({ id, memberIds }: Household, memberId: string): Promise<Result<void>> {
    return confirmed(() =>
      updateDoc(this.#household(id), {
        memberIds: memberIds.filter((other) => other !== memberId),
        [`memberNames.${memberId}`]: deleteField(),
      }),
    );
  }
}
