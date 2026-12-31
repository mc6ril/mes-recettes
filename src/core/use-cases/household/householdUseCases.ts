import { type AuthUser, firstNameOf } from '@/core/domain/auth/model';
import { InvitationPeriod } from '@/core/domain/household/InvitationPeriod';
import type { HouseholdGatewayInterface } from '@/core/domain/household/interface';
import type { Invitation } from '@/core/domain/household/model';
import type { DefaultWords } from '@/core/domain/language/interface';
import { fail, ok, type Result } from '@/core/shared/errors';
import { squeeze } from '@/core/shared/text';
import type { KitchenReaderInterface } from '@/core/store/interface';

type HouseholdPorts = {
  words: DefaultWords;
  store: KitchenReaderInterface;
  households: HouseholdGatewayInterface;
  currentUser: () => AuthUser | null;
  newId: () => string;
  newToken: () => string;
  now: () => Date;
};

export const createHouseholdUseCases = (ports: HouseholdPorts) => {
  const { words, store, households, currentUser, newId, newToken, now } = ports;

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
    return new InvitationPeriod(now()).refusal(invitation) ?? ok(invitation);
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
        memberNames: { [user.id]: firstNameOf(user, words.author) },
      });
    },

    /** Crée un lien à usage unique, valable sept jours ; renvoie son jeton. */
    invite: async (): Promise<Result<string>> => {
      const user = currentUser();
      const { household } = store.getSnapshot();
      if (!user || !household) {
        return fail('household-not-ready');
      }
      const token = newToken();
      const created = await households.createInvitation({
        token,
        householdId: household.id,
        householdName: household.name,
        invitedBy: user.id,
        expiresAt: new InvitationPeriod(now()).expiresAt,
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
        ? households.acceptInvitation(invitation.value, {
            id: user.id,
            name: firstNameOf(user, words.author),
          })
        : invitation;
    },

    removeMember: async (memberId: string): Promise<Result<void>> => {
      const { household } = store.getSnapshot();
      return household ? households.removeMember(household, memberId) : fail('household-not-ready');
    },
  };
};

export type HouseholdUseCases = ReturnType<typeof createHouseholdUseCases>;
