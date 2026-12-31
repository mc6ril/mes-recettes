import type { AuthUser } from '@/core/domain/auth/model';
import type { KitchenLanguage } from '@/core/domain/language/interface';
import type { RecipeRepositoryInterface } from '@/core/domain/recipe-book/interface';
import type { PublicRecipe, PublicRecipeGatewayInterface } from '@/core/domain/sharing/interface';
import type { Result } from '@/core/shared/errors';
import type { KitchenReaderInterface } from '@/core/store/interface';

export type SharingPorts = {
  language: Pick<KitchenLanguage, 'words'>;
  store: KitchenReaderInterface;
  links: PublicRecipeGatewayInterface;
  recipes: Pick<RecipeRepositoryInterface, 'save'>;
  newToken: () => string;
  now: () => Date;
  currentUser: () => AuthUser | null;
};

export interface SharingUseCasesInterface {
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
