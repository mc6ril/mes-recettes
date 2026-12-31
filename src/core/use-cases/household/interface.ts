import type { Invitation } from '@/core/domain/household/model';
import type { Result } from '@/core/shared/errors';

export interface HouseholdUseCasesInterface {
  openInvitation(token: string): Promise<Result<Invitation>>;
  create(text: string): Promise<Result<void>>;
  invite(): Promise<Result<string>>;
  accept(token: string): Promise<Result<void>>;
  removeMember(memberId: string): Promise<Result<void>>;
}
