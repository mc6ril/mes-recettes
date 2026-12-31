import { type Failure, fail } from '@/core/shared/errors';
import type { InvitationPeriodInterface, InvitationUse } from './interface';

const INVITATION_DAYS = 7;

export class InvitationPeriod implements InvitationPeriodInterface {
  readonly #now: Date;

  constructor(now: Date) {
    this.#now = now;
  }

  get expiresAt(): string {
    const expires = new Date(this.#now);
    expires.setDate(expires.getDate() + INVITATION_DAYS);
    return expires.toISOString();
  }

  refusal({ usedBy, expiresAt }: InvitationUse): Failure | null {
    if (usedBy !== null) {
      return fail('invitation-used');
    }
    return expiresAt <= this.#now.toISOString() ? fail('invitation-expired') : null;
  }
}
