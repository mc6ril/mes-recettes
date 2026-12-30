import type { KitchenLanguage } from '../langue/interface';
import {
  anyOf,
  type Check,
  filled,
  flag,
  listOf,
  number,
  oneOf,
  optional,
  orNull,
  shape,
  text,
} from '../shared/checks';
import { fail, ok, type Result } from '../shared/errors';
import type { StoredLine, StoredRecipe } from '../variantes/interface';
import { RecipeUpgrade } from '../variantes/RecipeUpgrade';
import { EXPORT_FORMAT, EXPORT_VERSION } from './exportRecipes';
import { INGREDIENT, isIngredient, isVariant } from './ingredientChecks';
import type { Recipe, RecipeEdit } from './model';

const EDIT = {
  at: filled,
  by: filled,
  changes: listOf(
    anyOf(
      shape({ kind: oneOf('created') }),
      shape({ kind: oneOf('added', 'removed'), ingredient: isIngredient }),
      shape({ kind: oneOf('changed'), from: isIngredient, to: isIngredient }),
      shape({ kind: oneOf('field'), field: filled }),
    ),
  ),
} satisfies Record<keyof RecipeEdit, Check>;

const isLine = shape({
  ...INGREDIENT,
  variant: optional(orNull(isVariant)),
  adaptation: optional(orNull(shape({ kind: oneOf('replace', 'remove', 'add'), text }))),
  group: orNull(text),
} satisfies Record<keyof StoredLine, Check>);

const isRecipeShape = shape({
  id: (value) => filled(value) && !(value as string).includes('/'),
  title: filled,
  category: filled,
  subcategory: orNull(text),
  months: listOf(number),
  meals: listOf(oneOf('dejeuner', 'diner', 'entree')),
  balance: orNull(oneOf('equilibre', 'plaisir', 'mixte')),
  servings: orNull(number),
  servingsMax: orNull(number),
  servingsUnit: text,
  totalMinutes: orNull(number),
  prepMinutes: orNull(number),
  drink: orNull(text),
  ingredients: listOf(isLine),
  utensils: listOf(text),
  steps: listOf(text),
  adaptedSteps: listOf(text),
  suggestions: listOf(text),
  notes: listOf(text),
  healthNotes: listOf(text),
  freeNote: text,
  nutrition: orNull(shape({ kcal: number, carbs: number, protein: number, fat: number })),
  lastCooked: orNull(text),
  cookedOn: listOf(text),
  history: optional(listOf(shape(EDIT))),
  batchCooking: optional(flag),
  keepPrivate: optional(flag),
  copiedFrom: optional(orNull(text)),
} satisfies Record<keyof Recipe, Check>);

export const isRecipe = (value: unknown): value is StoredRecipe => isRecipeShape(value);

export const isExport = (value: unknown): value is { version: unknown; recipes: unknown } =>
  shape({ format: oneOf(EXPORT_FORMAT) })(value);

/** Tout ou rien, comme les fiches Word. */
export const readExport = (
  { version, recipes }: { version: unknown; recipes: unknown },
  language: KitchenLanguage,
): Result<Recipe[]> => {
  if (typeof version === 'number' && version > EXPORT_VERSION) {
    return fail('import-too-recent');
  }
  return Array.isArray(recipes) && recipes.length > 0 && recipes.every(isRecipe)
    ? ok(recipes.map((stored) => new RecipeUpgrade(stored, language).recipe))
    : fail('import-not-recognized');
};
