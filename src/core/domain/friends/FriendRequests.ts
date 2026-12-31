import { InvitationPeriod } from '@/core/domain/household/InvitationPeriod';
import type {
  FriendInvitation,
  FriendRequestSources,
  FriendRequestsInterface,
  SentRequestStatus,
} from './interface';

export class FriendRequests implements FriendRequestsInterface {
  readonly #sources: FriendRequestSources;
  readonly #period: InvitationPeriod;

  constructor(sources: FriendRequestSources, now: Date) {
    this.#sources = sources;
    this.#period = new InvitationPeriod(now);
  }

  get received(): FriendInvitation[] {
    const { householdId, friends, received } = this.#sources;
    const known = new Set([householdId, ...friends.map(({ id }) => id)]);
    return received.filter(
      (invitation) => !known.has(invitation.householdId) && this.#period.refusal(invitation) === null,
    );
  }

  get sent(): SentRequestStatus[] {
    return this.#sources.sent.map(({ token, email, expiresAt }) => ({
      token,
      email,
      expired: this.#period.refusal({ usedBy: null, expiresAt }) !== null,
    }));
  }
}
