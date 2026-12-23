import { type AuthUser, userLabel } from '../auth/model';
import type { HouseholdGatewayInterface } from '../foyer/interface';
import type { Invitation } from '../foyer/model';
import { fail, ok, type Result } from '../shared/errors';
import { squeeze } from '../shared/text';
import type { KitchenReader } from './context';

const INVITATION_DAYS = 7;

type HouseholdPorts = {
  store: KitchenReader;
  households: HouseholdGatewayInterface;
  currentUser: () => AuthUser | null;
  newId: () => string;
  newToken: () => string;
  now: () => Date;
};

export const createHouseholdUseCases = (ports: HouseholdPorts) => {
  const { store, households, currentUser, newId, newToken, now } = ports;

  const openInvitation = async (token: string): Promise<Result<Invitation>> => {
    const read = await households.readInvitation(token);
    if (!read.ok) {
      return read;
    }
    const invitation = read.value;
    if (!invitation) {
      return fail('invitation-not-found');
    }
    if (invitation.householdId === store.getSnapshot().household?.id) {
      return fail('invitation-already-member');
    }
    if (invitation.usedBy !== null) {
      return fail('invitation-used');
    }
    return invitation.expiresAt <= now().toISOString() ? fail('invitation-expired') : ok(invitation);
  };

  return {
    openInvitation,

    create: async (text: string): Promise<Result<void>> => {
      const user = currentUser();
      const name = squeeze(text);
      if (!user) {
        return fail('auth-failed');
      }
      if (!name) {
        return fail('household-name-empty');
      }
      return households.create({
        id: newId(),
        name,
        ownerId: user.id,
        memberIds: [user.id],
        memberNames: { [user.id]: userLabel(user) },
      });
    },

    /** Crée un lien à usage unique, valable sept jours ; renvoie son jeton. */
    invite: async (): Promise<Result<string>> => {
      const user = currentUser();
      const { household } = store.getSnapshot();
      if (!user || !household) {
        return fail('household-not-ready');
      }
      const expires = new Date(now());
      expires.setDate(expires.getDate() + INVITATION_DAYS);
      const token = newToken();
      const created = await households.createInvitation({
        token,
        householdId: household.id,
        householdName: household.name,
        invitedBy: user.id,
        expiresAt: expires.toISOString(),
      });
      return created.ok ? ok(token) : created;
    },

    accept: async (token: string): Promise<Result<void>> => {
      const user = currentUser();
      if (!user) {
        return fail('auth-failed');
      }
      const invitation = await openInvitation(token);
      return invitation.ok
        ? households.acceptInvitation(invitation.value, { id: user.id, name: userLabel(user) })
        : invitation;
    },

    removeMember: async (memberId: string): Promise<Result<void>> => {
      const { household } = store.getSnapshot();
      return household ? households.removeMember(household, memberId) : fail('household-not-ready');
    },
  };
};

export type HouseholdUseCases = ReturnType<typeof createHouseholdUseCases>;
