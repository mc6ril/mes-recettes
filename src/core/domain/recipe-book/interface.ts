import type { Notebook } from '@/core/domain/notebook/interface';
import type { Recipe } from '@/core/domain/recipe/model';
import type { AppError, Result } from '@/core/shared/errors';

/** Recettes reçues d'un foyer ami. */
export type FriendShelf = { id: string; name: string; recipes: Recipe[] };

export type FriendRecipe = { householdId: string; householdName: string; recipe: Recipe };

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

/** Tous les foyers amis à la fois, là où l'identifiant d'un seul est attendu. */
export const ALL_FRIENDS = 'tous-les-amis';

/** Façon d'écarter une recette : seule celle du foyer se supprime, une version modifiée rend l'originale. */
export type Removal = 'remove' | 'hide' | 'revert';

export interface RecipeOriginsInterface {
  readonly household: Recipe[];
  /** Créées, importées ou modifiées par le foyer. */
  readonly ours: Recipe[];
  original(recipeId: string): Recipe | null;
  removal(recipeId: string): Removal;
  friendOf(recipeId: string): FriendRecipe | null;
  sharedBy(friendId: string): Recipe[];
  from(friendId: string | null): Recipe[];
}

/** Recettes d'un foyer. Les écritures sont prises en compte aussitôt et envoyées en arrière-plan. */
export interface RecipeRepositoryInterface {
  watch(
    householdId: string,
    onChange: (sources: RecipeSources) => void,
    onError: (error: AppError) => void,
  ): () => void;
  save(householdId: string, recipe: Recipe): Result<void>;
  remove(householdId: string, recipeId: string): Result<void>;
  /** Masque une recette de la base pour ce foyer ; ses notes sont gardées. */
  hide(householdId: string, recipeId: string): Result<void>;
  show(householdId: string, recipeId: string): Result<void>;
  /** Reprend la version de la base ; ce que le foyer a noté est gardé. */
  restore(householdId: string, recipe: Recipe): Result<void>;
  restoreAll(
    householdId: string,
    recipes: Recipe[],
    onProgress: (done: number) => void,
  ): Promise<Result<void>>;
  setFreeNote(householdId: string, recipeId: string, text: string): Result<void>;
  addCooked(householdId: string, recipeId: string, day: string): Result<void>;
  /** Import : attend la confirmation du serveur, lot par lot. */
  saveAll(householdId: string, recipes: Recipe[], onProgress: (done: number) => void): Promise<Result<void>>;
}
