import type { Ingredient, IngredientLine, Recipe, Variant } from '../recettes/model';

export type VariantRow =
  | { kind: 'plain' | 'replaced' | 'removed' | 'new'; line: IngredientLine }
  | { kind: 'changed'; line: IngredientLine; original: Ingredient }
  | { kind: 'unclear'; line: IngredientLine; text: string };

export interface RecipeVariantInterface {
  readonly used: IngredientLine[];
  readonly rows: VariantRow[];
}

export type LegacyAdaptation = { kind: 'replace' | 'remove' | 'add'; text: string };

export interface LegacyVariantInterface {
  readonly variant: Variant;
}

export type StoredLine = Omit<IngredientLine, 'variant'> & {
  variant?: Variant | null;
  adaptation?: LegacyAdaptation | null;
};

export type StoredRecipe = Omit<Recipe, 'ingredients'> & { ingredients: StoredLine[] };

export interface RecipeUpgradeInterface {
  readonly recipe: Recipe;
}
