import type { FriendGatewayInterface } from '../amis/interface';
import type { AuthGatewayInterface } from '../auth/interface';
import type { AuthUser, PasswordChangeForm } from '../auth/model';
import type { HouseholdGatewayInterface } from '../foyer/interface';
import type { KnownMember } from '../foyer/model';
import type { PublicRecipeGatewayInterface } from '../partage/interface';
import type { Result } from '../shared/errors';

export type DepartureKind = 'erase' | 'hand-over' | 'leave';

export interface AccountDepartureInterface {
  readonly kind: DepartureKind;
  readonly successor: KnownMember | null;
}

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
