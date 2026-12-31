import { type Household, type KnownMember, membersOf } from '@/core/domain/household/model';
import type { AccountDepartureInterface, DepartureKind } from './interface';

export class AccountDeparture implements AccountDepartureInterface {
  readonly #household: Household;
  readonly #userId: string;

  constructor(household: Household, userId: string) {
    this.#household = household;
    this.#userId = userId;
  }

  get kind(): DepartureKind {
    if (this.#next === null) {
      return 'erase';
    }
    return this.#household.ownerId === this.#userId ? 'hand-over' : 'leave';
  }

  get successor(): KnownMember | null {
    return this.kind === 'hand-over' ? this.#next : null;
  }

  get #next(): KnownMember | null {
    return membersOf(this.#household).find(({ id }) => id !== this.#userId) ?? null;
  }
}
