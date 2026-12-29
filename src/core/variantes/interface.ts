import type { Notebook, RecipeContent } from '../carnet/interface';
import type { Ingredient, IngredientLine, Recipe, RecipeEdit, Variant } from '../recettes/model';
import type { ImportPlan } from '../recettes/planImport';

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

export type ProposalContent = {
  id: string;
  ingredients: Ingredient[];
  changes: { index: number; variant: Variant }[];
  added: Ingredient[];
  steps: string[];
};

export type VariantFile = { author: string; proposals: ProposalContent[] };

export interface VariantProposalInterface {
  appliedTo(recipe: Recipe): Recipe | null;
}

export interface VariantPlanInterface {
  readonly plan: ImportPlan;
}

export interface RecipeUpgradeInterface {
  readonly recipe: Recipe;
}
