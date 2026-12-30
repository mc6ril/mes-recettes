import type { RecipeSources } from '../base/interface';
import type { AppError, Result } from '../shared/errors';
import type { Dish, Ingredient, NamedIngredient, Quantity, Recipe } from './model';

/** Saisie d'un ingrédient : la quantité telle qu'écrite (« 1/2 », « 2 à 3 »), le code de l'unité, le nom et sa note. */
export type EntryFields = { quantity: string; unit: string | null; name: string };

/** Passage d'une ligne écrite à un ingrédient, et retour sans perte. */
export interface IngredientReaderInterface {
  /** null pour une ligne vide. */
  read(text: string): Ingredient | null;
  write(ingredient: Ingredient): string;
  /** null si le texte n'est pas seulement un nombre ou une fourchette. */
  readQuantity(text: string): Quantity | null;
  writeQuantity(quantity: Quantity): string;
  /** Nom et note, sans y chercher de quantité ; null pour un texte vide. */
  readName(text: string): NamedIngredient | null;
}

export interface IngredientFieldsInterface {
  /** null pour une ligne vide. */
  readonly ingredient: Ingredient | null;
  /** Une quantité ou une unité écrite dans un autre champ rejoint le sien. */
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
