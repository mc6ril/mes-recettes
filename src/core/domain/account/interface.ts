import type { KnownMember } from '@/core/domain/household/model';

export type DepartureKind = 'erase' | 'hand-over' | 'leave';

export interface AccountDepartureInterface {
  readonly kind: DepartureKind;
  readonly successor: KnownMember | null;
}
