import type { AppError, Failure, Result } from '@/core/shared/errors';
import type { Household, Invitation, Member, NewInvitation } from './model';

export interface HouseholdGatewayInterface {
  /** Foyer de l'utilisateur, null s'il n'en a pas ; suit les changements en temps réel. */
  watch(
    userId: string,
    onChange: (household: Household | null) => void,
    onError: (error: AppError) => void,
  ): () => void;
  create(household: Household): Promise<Result<void>>;
  rename(householdId: string, name: string): Promise<Result<void>>;
  createInvitation(invitation: NewInvitation): Promise<Result<void>>;
  readInvitation(token: string): Promise<Result<Invitation | null>>;
  acceptInvitation(invitation: Invitation, member: Member): Promise<Result<void>>;
  /** Retire un membre : lui-même (quitter) ou un autre, par le propriétaire. */
  removeMember(household: Household, memberId: string): Promise<Result<void>>;
  listFor(userId: string): Promise<Result<Household[]>>;
  handOver(household: Household, successorId: string): Promise<Result<void>>;
  erase(householdId: string): Promise<Result<void>>;
}

export type InvitationUse = Pick<Invitation, 'usedBy' | 'expiresAt'>;

export interface InvitationPeriodInterface {
  readonly expiresAt: string;
  refusal(invitation: InvitationUse): Failure | null;
}

/** Lien ouvert avant la connexion, gardé jusqu'à ce que l'utilisateur soit connecté. */
export interface PendingInvitationInterface {
  remember(token: string): void;
  pending(): string | null;
  forget(): void;
}
