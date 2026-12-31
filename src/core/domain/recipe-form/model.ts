import type { Ingredient } from '@/core/domain/ingredients/model';
import type { DefaultWords } from '@/core/domain/language/interface';
import type { Balance, Meal, Variant } from '@/core/domain/recipe/model';
import { EMPTY_FIELDS } from './entryFields';
import type { EntryFields } from './interface';

/** `known` : ingrédient enregistré, gardé tel quel tant que ses champs n'ont pas changé. */
export type IngredientEntry = EntryFields & { known: Ingredient | null };

export type VariantForm =
  { kind: 'none' } | { kind: 'replace'; by: IngredientEntry[] } | Exclude<Variant, { kind: 'replace' }>;

export type IngredientRow = IngredientEntry & { group: string | null; variant: VariantForm };

/** Saisie telle qu'à l'écran : une ligne par ingrédient, une étape par paragraphe. */
export type RecipeForm = {
  title: string;
  category: string;
  months: number[];
  meals: Meal[];
  balance: Balance | null;
  servings: string;
  servingsUnit: string;
  totalMinutes: string;
  prepMinutes: string;
  drink: string;
  ingredients: IngredientRow[];
  steps: string;
  adaptedSteps: string;
  batchCooking: boolean;
  keepPrivate: boolean;
};

export const newEntry = (fields: EntryFields = EMPTY_FIELDS): IngredientEntry => ({ ...fields, known: null });

export const newRow = (fields?: EntryFields): IngredientRow => ({
  ...newEntry(fields),
  group: null,
  variant: { kind: 'none' },
});

export const emptyForm = ({ servingsUnit }: DefaultWords): RecipeForm => ({
  title: '',
  category: '',
  months: [],
  meals: [],
  balance: null,
  servings: '2',
  servingsUnit,
  totalMinutes: '',
  prepMinutes: '',
  drink: '',
  ingredients: [newRow()],
  steps: '',
  adaptedSteps: '',
  batchCooking: false,
  keepPrivate: false,
});
