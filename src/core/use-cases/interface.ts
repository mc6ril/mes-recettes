import type { AuthGatewayInterface } from '../auth/interface';
import type { AuthUser, PasswordChangeForm } from '../auth/model';
import type { FriendGatewayInterface, FriendInvitation } from '../friends/interface';
import type { HouseholdGatewayInterface } from '../household/interface';
import type { KitchenLanguage } from '../language/interface';
import type { Recipe } from '../recipe/model';
import type { RecipeCollection, RecipeRepositoryInterface } from '../recipe-book/interface';
import type { Result } from '../shared/errors';
import type { PublicRecipe, PublicRecipeGatewayInterface } from '../sharing/interface';
import type { KitchenState } from '../store/KitchenStore';
import type { WeekSlot } from '../week/interface';

export type KitchenChange = {
  saved?: Recipe[];
  removedIds?: string[];
  base?: Recipe[];
};

export interface ObservableKitchenInterface {
  subscribe(listener: () => void): () => void;
  getSnapshot(): KitchenState;
}

export interface FriendUseCasesInterface {
  follow(): () => void;
  invite(): Promise<Result<string>>;
  request(email: string): Promise<Result<string>>;
  cancel(token: string): Promise<Result<void>>;
  decline(token: string): Promise<Result<void>>;
  open(token: string): Promise<Result<FriendInvitation>>;
  accept(token: string): Promise<Result<void>>;
  share(before: RecipeCollection, change: KitchenChange): number;
  end(friendId: string): Promise<Result<void>>;
}

export type PublicSharingPorts = {
  language: Pick<KitchenLanguage, 'words'>;
  store: { getSnapshot: () => KitchenState };
  links: PublicRecipeGatewayInterface;
  recipes: Pick<RecipeRepositoryInterface, 'save'>;
  newToken: () => string;
  now: () => Date;
  currentUser: () => AuthUser | null;
};

export interface PublicSharingInterface {
  share(recipeId: string): Promise<Result<string>>;
  stop(recipeId: string): Promise<Result<void>>;
  forget(recipeIds: string[]): Result<void>;
  open(token: string): Promise<Result<PublicRecipe>>;
  add(token: string): Promise<Result<string>>;
  report(token: string): Promise<Result<void>>;
  reported(): Promise<Result<PublicRecipe[]>>;
  dismiss(token: string): Promise<Result<void>>;
  moderate(shared: PublicRecipe): Promise<Result<void>>;
}

export interface WeekUseCasesInterface {
  keep(recipeId: string, servings: number): Result<void>;
  place(recipeId: string, slot: WeekSlot | null): Result<void>;
  releaseUnplaced(recipeId: string): Result<void>;
  remove(recipeId: string): Result<void>;
  withdraw(recipeId: string): Result<void>;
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
