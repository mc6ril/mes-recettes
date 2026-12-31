import type { Recipe } from '@/core/domain/recipe/model';
import type { AppError, Result } from '@/core/shared/errors';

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

export interface ShareableRecipesInterface {
  find(recipeId: string): Recipe | null;
}
