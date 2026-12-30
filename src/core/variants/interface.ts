import type { Ingredient } from '../ingredients/model';
import type { IngredientLine } from '../recipe/model';

export type VariantRow =
  | { kind: 'plain' | 'replaced' | 'removed' | 'new'; line: IngredientLine }
  | { kind: 'changed'; line: IngredientLine; original: Ingredient }
  | { kind: 'unclear'; line: IngredientLine; text: string };

export interface RecipeVariantInterface {
  readonly used: IngredientLine[];
  readonly rows: VariantRow[];
}
