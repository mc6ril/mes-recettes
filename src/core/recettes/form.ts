import { findIngredient } from '../ingredients/catalogue';
import { fail, ok, type Result } from '../shared/errors';
import { slug, squeeze } from '../shared/text';
import type { Balance, Ingredient, IngredientLine, Meal, Recipe, Variant } from './model';
import { ingredientToText, parseIngredientLine } from './parseIngredient';

/** `known` : ingrédient enregistré, gardé tel quel tant que son texte n'a pas changé. */
export type IngredientEntry = { text: string; known: Ingredient | null };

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

export const newRow = (text = ''): IngredientRow => ({
  text,
  known: null,
  group: null,
  variant: { kind: 'none' },
});

export const emptyForm = (): RecipeForm => ({
  title: '',
  category: '',
  months: [],
  meals: [],
  balance: null,
  servings: '2',
  servingsUnit: 'personnes',
  totalMinutes: '',
  prepMinutes: '',
  drink: '',
  ingredients: [newRow()],
  steps: '',
  adaptedSteps: '',
  batchCooking: false,
  keepPrivate: false,
});

const numberField = (value: number | null): string => (value === null ? '' : String(value));

const toEntry = (known: Ingredient): IngredientEntry => ({ text: ingredientToText(known), known });

const toVariantForm = (variant: Variant | null): VariantForm => {
  if (variant === null) {
    return { kind: 'none' };
  }
  return variant.kind === 'replace' ? { kind: 'replace', by: variant.by.map(toEntry) } : variant;
};

const toRow = ({ variant, group, ...ingredient }: IngredientLine): IngredientRow => ({
  ...toEntry(ingredient),
  group,
  variant: toVariantForm(variant),
});

export const toForm = (recipe: Recipe): RecipeForm => ({
  title: recipe.title,
  category: recipe.category,
  months: recipe.months,
  meals: recipe.meals,
  balance: recipe.balance,
  servings: numberField(recipe.servings),
  servingsUnit: recipe.servingsUnit,
  totalMinutes: numberField(recipe.totalMinutes),
  prepMinutes: numberField(recipe.prepMinutes),
  drink: recipe.drink ?? '',
  ingredients: recipe.ingredients.map(toRow),
  steps: recipe.steps.join('\n\n'),
  adaptedSteps: recipe.adaptedSteps.join('\n\n'),
  batchCooking: recipe.batchCooking,
  keepPrivate: recipe.keepPrivate,
});

export const parseCount = (text: string): Result<number | null> => {
  const clean = text.trim();
  if (!clean) {
    return ok(null);
  }
  const value = Number(clean);
  return Number.isInteger(value) && value > 0 && value < 10000 ? ok(value) : fail('recipe-number-invalid');
};

const newId = (title: string, suffix: string): string => `${slug(title) || 'recette'}-${suffix}`;

const BLANK: Omit<
  Recipe,
  'id' | 'title' | 'category' | 'ingredients' | 'steps' | 'adaptedSteps' | 'batchCooking' | 'keepPrivate'
> = {
  subcategory: null,
  months: [],
  meals: [],
  balance: null,
  servings: null,
  servingsMax: null,
  servingsUnit: 'personnes',
  totalMinutes: null,
  prepMinutes: null,
  drink: null,
  utensils: [],
  suggestions: [],
  notes: [],
  healthNotes: [],
  freeNote: '',
  nutrition: null,
  lastCooked: null,
  cookedOn: [],
  history: [],
  copiedFrom: null,
};

export const parseEntry = ({ text, known }: IngredientEntry): Ingredient | null =>
  known && ingredientToText(known) === text.trim() ? known : parseIngredientLine(text);

export const parseVariant = (form: VariantForm, original: Ingredient): Result<Variant | null> => {
  if (form.kind === 'none') {
    return ok(null);
  }
  if (form.kind !== 'replace') {
    return ok(form);
  }
  const by = form.by.flatMap((entry) => parseEntry(entry) ?? []);
  if (by.length === 0) {
    return fail('recipe-variant-empty');
  }
  const unknown = by.find(
    ({ ingredientId, name }) => ingredientId !== original.ingredientId && !findIngredient(name),
  );
  if (unknown) {
    return fail('recipe-variant-unknown', unknown.name);
  }
  const unchanged =
    by.length === 1 && by.every((only) => ingredientToText(only) === ingredientToText(original));
  return ok(unchanged ? null : { kind: 'replace', by });
};

const parseRows = (rows: IngredientRow[]): Result<IngredientLine[]> => {
  const lines: IngredientLine[] = [];
  for (const row of rows) {
    const ingredient = parseEntry(row);
    if (!ingredient) {
      continue;
    }
    const variant = parseVariant(row.variant, ingredient);
    if (!variant.ok) {
      return variant;
    }
    lines.push({ ...ingredient, variant: variant.value, group: row.group });
  }
  return lines.length > 0 ? ok(lines) : fail('recipe-ingredients-empty');
};

const parseSteps = (text: string): string[] =>
  text
    .split(/\n\s*\n/)
    .map((step) => step.trim())
    .filter(Boolean);

type FormContext = { existing: Recipe | null; suffix: string };

export const fromForm = (form: RecipeForm, { existing, suffix }: FormContext): Result<Recipe> => {
  const title = squeeze(form.title);
  if (!title) {
    return fail('recipe-title-empty');
  }
  const ingredients = parseRows(form.ingredients);
  if (!ingredients.ok) {
    return ingredients;
  }
  const steps = parseSteps(form.steps);
  if (steps.length === 0) {
    return fail('recipe-steps-empty');
  }
  const servings = parseCount(form.servings);
  const totalMinutes = parseCount(form.totalMinutes);
  const prepMinutes = parseCount(form.prepMinutes);
  if (!servings.ok) {
    return servings;
  }
  if (!totalMinutes.ok) {
    return totalMinutes;
  }
  if (!prepMinutes.ok) {
    return prepMinutes;
  }
  return ok({
    ...(existing ?? BLANK),
    id: existing?.id ?? newId(title, suffix),
    title,
    category: squeeze(form.category) || 'Autres',
    months: [...form.months].sort((a, b) => a - b),
    meals: form.meals,
    balance: form.balance,
    servings: servings.value,
    servingsUnit: squeeze(form.servingsUnit) || 'personnes',
    totalMinutes: totalMinutes.value,
    prepMinutes: prepMinutes.value,
    drink: squeeze(form.drink) || null,
    ingredients: ingredients.value,
    steps,
    adaptedSteps: parseSteps(form.adaptedSteps),
    batchCooking: form.batchCooking,
    keepPrivate: form.keepPrivate,
  });
};
