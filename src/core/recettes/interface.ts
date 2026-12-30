import type { RecipeSources } from '../base/interface';
import type { AppError, Result } from '../shared/errors';
import type { Dish, Ingredient, Recipe } from './model';

/** Quantité (« 110 g ») et ingrédient, tels qu'à l'écran. */
export type EntryFields = { amount: string; name: string };

/** Passage d'une ligne écrite à un ingrédient, et retour sans perte. */
export interface IngredientReaderInterface {
  /** null pour une ligne vide. */
  read(text: string): Ingredient | null;
  write(ingredient: Ingredient): string;
}

export interface IngredientFieldsInterface {
  readonly text: string;
  readonly tidied: EntryFields;
}

export interface IngredientTextInterface {
  readonly fields: EntryFields;
  readonly ingredient: Ingredient | null;
  readonly known: boolean;
  readonly suggestions: string[];
}

export interface RecipeDraftInterface {
  readonly dish: Dish;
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
