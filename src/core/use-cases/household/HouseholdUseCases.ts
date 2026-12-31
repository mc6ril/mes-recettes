import { type AuthUser, firstNameOf } from '@/core/domain/auth/model';
import { InvitationPeriod } from '@/core/domain/household/InvitationPeriod';
import type { HouseholdGatewayInterface } from '@/core/domain/household/interface';
import type { Invitation } from '@/core/domain/household/model';
import type { DefaultWords } from '@/core/domain/language/interface';
import { fail, ok, type Result } from '@/core/shared/errors';
import { squeeze } from '@/core/shared/text';
import type { KitchenReaderInterface } from '@/core/store/interface';
import type { HouseholdUseCasesInterface } from './interface';

type HouseholdPorts = {
  words: DefaultWords;
  store: KitchenReaderInterface;
  households: HouseholdGatewayInterface;
  currentUser: () => AuthUser | null;
  newId: () => string;
  newToken: () => string;
  now: () => Date;
};

export class HouseholdUseCases implements HouseholdUseCasesInterface {
  readonly #ports: HouseholdPorts;

  constructor(ports: HouseholdPorts) {
    this.#ports = ports;
  }

  async openInvitation(token: string): Promise<Result<Invitation>> {
    const read = await this.#ports.households.readInvitation(token);
    if (!read.ok) {
      return read;
    }
    const invitation = read.value;
    if (!invitation) {
      return fail('invitation-not-found');
    }
    if (invitation.householdId === this.#ports.store.getSnapshot().household?.id) {
      return fail('invitation-already-member');
    }
    return new InvitationPeriod(this.#ports.now()).refusal(invitation) ?? ok(invitation);
  }

  async create(text: string): Promise<Result<void>> {
    const user = this.#ports.currentUser();
    const name = squeeze(text);
    if (!user) {
      return fail('auth-failed');
    }
    if (!name) {
      return fail('household-name-empty');
    }
    return this.#ports.households.create({
      id: this.#ports.newId(),
      name,
      ownerId: user.id,
      memberIds: [user.id],
      memberNames: { [user.id]: firstNameOf(user, this.#ports.words.author) },
    });
  }

  /** Crée un lien à usage unique, valable sept jours ; renvoie son jeton. */
  async invite(): Promise<Result<string>> {
    const user = this.#ports.currentUser();
    const { household } = this.#ports.store.getSnapshot();
    if (!user || !household) {
      return fail('household-not-ready');
    }
    const token = this.#ports.newToken();
    const created = await this.#ports.households.createInvitation({
      token,
      householdId: household.id,
      householdName: household.name,
      invitedBy: user.id,
      expiresAt: new InvitationPeriod(this.#ports.now()).expiresAt,
    });
    return created.ok ? ok(token) : created;
  }

  async accept(token: string): Promise<Result<void>> {
    const user = this.#ports.currentUser();
    if (!user) {
      return fail('auth-failed');
    }
    const invitation = await this.openInvitation(token);
    return invitation.ok
      ? this.#ports.households.acceptInvitation(invitation.value, {
          id: user.id,
          name: firstNameOf(user, this.#ports.words.author),
        })
      : invitation;
  }

  async removeMember(memberId: string): Promise<Result<void>> {
    const { household } = this.#ports.store.getSnapshot();
    return household ? this.#ports.households.removeMember(household, memberId) : fail('household-not-ready');
  }
}
