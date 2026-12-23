import { fail, ok, type Result } from '../shared/errors';
import { EXPORT_FORMAT, EXPORT_VERSION } from './exportRecipes';
import type { Recipe } from './model';

type Check = (value: unknown) => boolean;

const text: Check = (value) => typeof value === 'string';
const filled: Check = (value) => typeof value === 'string' && value.trim() !== '';
const number: Check = (value) => typeof value === 'number';
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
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

const isLine = shape({
  ingredientId: filled,
  name: filled,
  quantity: orNull(number),
  quantityMax: orNull(number),
  unit: orNull(text),
  note: orNull(text),
  adaptation: orNull(shape({ kind: oneOf('replace', 'remove', 'add'), text })),
  group: orNull(text),
} satisfies Record<keyof Recipe['ingredients'][number], Check>);

const isRecipe = shape({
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
    ? ok(recipes as Recipe[])
    : fail('import-not-recognized');
};
