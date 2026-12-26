import type { FriendRecipe } from '../amis/interface';
import type { Notebook } from '../carnet/interface';
import type { Recipe } from '../recettes/model';
import type { Result } from '../shared/errors';

export type RecipeSources = {
  base: Recipe[];
  own: Recipe[];
  removedIds: string[];
  notebooks: Map<string, Partial<Notebook>>;
};

export type RecipeCollection = {
  recipes: Recipe[];
  base: Recipe[];
  ownIds: string[];
  hiddenIds: string[];
  friendRecipes: FriendRecipe[];
};

export type HouseholdShelves = Pick<RecipeCollection, 'recipes' | 'base' | 'ownIds'>;

export interface RecipeBookInterface {
  readonly collection: RecipeCollection;
}

export interface BaseMatchInterface {
  matches(recipe: Recipe): boolean;
}

export interface BaseAdoptionInterface {
  readonly recipes: Recipe[];
}

export interface BaseCandidatesInterface {
  readonly recipes: Recipe[];
}

export interface BasePublicationInterface {
  readonly recipe: Recipe;
}

export interface BaseRepositoryInterface {
  isAdmin(userId: string): Promise<boolean>;
  publish(recipes: Recipe[], onProgress: (done: number) => void): Promise<Result<void>>;
  withdraw(recipeId: string): Promise<Result<void>>;
}
