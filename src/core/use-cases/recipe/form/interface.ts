import type { Ingredient } from '@/core/domain/ingredients/model';
import type { KitchenLanguage } from '@/core/domain/language/interface';
import type { Dish } from '@/core/domain/recipe/model';

/** Ce qu'il faut d'une langue pour lire une saisie. */
export type EntryLanguage = Pick<KitchenLanguage, 'catalogue' | 'reader'>;

/** Saisie d'un ingrédient : la quantité telle qu'écrite (« 1/2 », « 2 à 3 »), le code de l'unité, le nom et sa note. */
export type EntryFields = { quantity: string; unit: string | null; name: string };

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
