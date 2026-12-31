import type { AuthGatewayInterface } from '@/core/domain/auth/interface';
import type { AuthUser, PasswordChangeForm } from '@/core/domain/auth/model';
import type { FriendGatewayInterface } from '@/core/domain/friends/interface';
import type { HouseholdGatewayInterface } from '@/core/domain/household/interface';
import type { PublicRecipeGatewayInterface } from '@/core/domain/sharing/interface';
import type { Result } from '@/core/shared/errors';

export type AccountPorts = {
  auth: Pick<
    AuthGatewayInterface,
    'prepareGoogleConfirmation' | 'confirmIdentity' | 'changePassword' | 'sendPasswordReset' | 'deleteAccount'
  >;
  households: Pick<HouseholdGatewayInterface, 'listFor' | 'removeMember' | 'handOver' | 'erase'>;
  friends: Pick<FriendGatewayInterface, 'endAll' | 'forget'>;
  links: Pick<PublicRecipeGatewayInterface, 'withdrawAll'>;
  store: { open(userId: string, email: string | null): void; close(): void };
  currentUser: () => AuthUser | null;
  flush: () => Promise<Result<void>>;
};

export interface AccountUseCasesInterface {
  changePassword(form: PasswordChangeForm): Promise<Result<void>>;
  sendPasswordLink(): Promise<Result<string>>;
  prepareRemoval(): Promise<void>;
  remove(password: string): Promise<Result<void>>;
}
