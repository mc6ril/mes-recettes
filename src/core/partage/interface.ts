import type { AuthUser } from '../auth/model';
import type { KitchenLanguage } from '../langue/interface';
import type { RecipeRepositoryInterface } from '../recettes/interface';
import type { Recipe } from '../recettes/model';
import type { AppError, Result } from '../shared/errors';
import type { KitchenState } from '../store/KitchenStore';

export type PublicLink = { recipeId: string; token: string };

export type PublicRecipe = { token: string; householdId: string; recipe: Recipe };

export interface PublicRecipeGatewayInterface {
  watchLinks(
    householdId: string,
    onChange: (links: PublicLink[]) => void,
    onError: (error: AppError) => void,
  ): () => void;
  publish(shared: PublicRecipe, options: { renewed: boolean }): Promise<Result<void>>;
  withdraw(householdId: string, link: PublicLink): Promise<Result<void>>;
  drop(householdId: string, link: PublicLink): Result<void>;
  withdrawAll(householdId: string): Promise<Result<void>>;
  read(token: string): Promise<Result<PublicRecipe | null>>;
  report(token: string): Promise<Result<void>>;
  reported(): Promise<Result<PublicRecipe[]>>;
  dismiss(token: string): Promise<Result<void>>;
  moderate(shared: PublicRecipe): Promise<Result<void>>;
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

export interface ShareableRecipesInterface {
  find(recipeId: string): Recipe | null;
}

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
