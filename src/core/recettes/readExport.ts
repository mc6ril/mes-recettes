import { fail, ok, type Result } from '../shared/errors';
import type { StoredLine, StoredRecipe } from '../variantes/interface';
import { RecipeUpgrade } from '../variantes/RecipeUpgrade';
import { EXPORT_FORMAT, EXPORT_VERSION } from './exportRecipes';
import type { Ingredient, Recipe } from './model';

type Check = (value: unknown) => boolean;

const text: Check = (value) => typeof value === 'string';
const filled: Check = (value) => typeof value === 'string' && value.trim() !== '';
const number: Check = (value) => typeof value === 'number';
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
const optional =
  (check: Check): Check =>
  (value) =>
    value === undefined || check(value);
const anyOf =
  (...checks: Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
const oneOf =
  (...allowed: string[]): Check =>
  (value) =>
    allowed.includes(value as string);
const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
const shape =
  (checks: Record<string, Check>): Check =>
  (value) =>
    typeof value === 'object' &&
    value !== null &&
    Object.entries(checks).every(([key, check]) => check((value as Record<string, unknown>)[key]));

const INGREDIENT = {
  ingredientId: filled,
  name: filled,
  quantity: orNull(number),
  quantityMax: orNull(number),
  unit: orNull(text),
  note: orNull(text),
} satisfies Record<keyof Ingredient, Check>;

const isVariant = anyOf(
  shape({ kind: oneOf('replace'), by: listOf(shape(INGREDIENT)) }),
  shape({ kind: oneOf('remove', 'add') }),
  shape({ kind: oneOf('unclear'), text }),
);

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
} satisfies Record<keyof Recipe, Check>);

const isRecipe = (value: unknown): value is StoredRecipe => isRecipeShape(value);

export const isExport = (value: unknown): value is { version: unknown; recipes: unknown } =>
  shape({ format: oneOf(EXPORT_FORMAT) })(value);

/** Tout ou rien, comme les fiches Word. */
export const readExport = ({
  version,
  recipes,
}: {
  version: unknown;
  recipes: unknown;
}): Result<Recipe[]> => {
  if (typeof version === 'number' && version > EXPORT_VERSION) {
    return fail('import-too-recent');
  }
  return Array.isArray(recipes) && recipes.length > 0 && recipes.every(isRecipe)
    ? ok(recipes.map((stored) => new RecipeUpgrade(stored).recipe))
    : fail('import-not-recognized');
};
