import type { Notebook, RecipeContent } from '../notebook/interface';
import type { IngredientLine, Recipe, RecipeEdit, Variant } from '../recipe/model';

export type LegacyAdaptation = { kind: 'replace' | 'remove' | 'add'; text: string };

export interface LegacyVariantInterface {
  readonly variant: Variant;
}

export type StoredLine = Omit<IngredientLine, 'variant'> & {
  variant?: Variant | null;
  adaptation?: LegacyAdaptation | null;
};

export type StoredRecipe = Omit<
  RecipeContent,
  'ingredients' | 'history' | 'batchCooking' | 'keepPrivate' | 'copiedFrom'
> &
  Partial<Notebook> & {
    ingredients: StoredLine[];
    history?: RecipeEdit[];
    batchCooking?: boolean;
    keepPrivate?: boolean;
    copiedFrom?: string | null;
  };

export interface RecipeUpgradeInterface {
  readonly recipe: Recipe;
}

export interface ReceivedRecipesInterface {
  readonly recipes: Recipe[];
}
