import type { DefaultWords, KitchenLanguage } from '../langue/interface';
import { fail, ok, type Result } from '../shared/errors';
import { slug, squeeze } from '../shared/text';
import type { EntryLanguage } from './IngredientText';
import type { IngredientReaderInterface } from './interface';
import type { Balance, Ingredient, IngredientLine, Meal, Recipe, Variant } from './model';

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

const numberField = (value: number | null): string => (value === null ? '' : String(value));

const toEntry = (known: Ingredient, reader: IngredientReaderInterface): IngredientEntry => ({
  text: reader.write(known),
  known,
});

const toVariantForm = (variant: Variant | null, reader: IngredientReaderInterface): VariantForm => {
  if (variant === null) {
    return { kind: 'none' };
  }
  return variant.kind === 'replace'
    ? { kind: 'replace', by: variant.by.map((known) => toEntry(known, reader)) }
    : variant;
};

const toRow = (
  { variant, group, ...ingredient }: IngredientLine,
  reader: IngredientReaderInterface,
): IngredientRow => ({
  ...toEntry(ingredient, reader),
  group,
  variant: toVariantForm(variant, reader),
});

export const toForm = (recipe: Recipe, reader: IngredientReaderInterface): RecipeForm => ({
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
  ingredients: recipe.ingredients.map((line) => toRow(line, reader)),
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
  | 'id'
  | 'title'
  | 'category'
  | 'servingsUnit'
  | 'ingredients'
  | 'steps'
  | 'adaptedSteps'
  | 'batchCooking'
  | 'keepPrivate'
> = {
  subcategory: null,
  months: [],
  meals: [],
  balance: null,
  servings: null,
  servingsMax: null,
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

export const parseEntry = (
  { text, known }: IngredientEntry,
  reader: IngredientReaderInterface,
): Ingredient | null => (known && reader.write(known) === text.trim() ? known : reader.read(text));

export const parseVariant = (
  form: VariantForm,
  original: Ingredient,
  { catalogue, reader }: EntryLanguage,
): Result<Variant | null> => {
  if (form.kind === 'none') {
    return ok(null);
  }
  if (form.kind !== 'replace') {
    return ok(form);
  }
  const by = form.by.flatMap((entry) => parseEntry(entry, reader) ?? []);
  if (by.length === 0) {
    return fail('recipe-variant-empty');
  }
  const unknown = by.find(
    ({ ingredientId, name }) => ingredientId !== original.ingredientId && !catalogue.find(name),
  );
  if (unknown) {
    return fail('recipe-variant-unknown', unknown.name);
  }
  const unchanged = by.length === 1 && by.every((only) => reader.write(only) === reader.write(original));
  return ok(unchanged ? null : { kind: 'replace', by });
};

const parseRows = (rows: IngredientRow[], language: EntryLanguage): Result<IngredientLine[]> => {
  const lines: IngredientLine[] = [];
  for (const row of rows) {
    const ingredient = parseEntry(row, language.reader);
    if (!ingredient) {
      continue;
    }
    const variant = parseVariant(row.variant, ingredient, language);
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

type FormContext = {
  existing: Recipe | null;
  suffix: string;
  language: Pick<KitchenLanguage, 'catalogue' | 'reader' | 'words'>;
};

export const fromForm = (form: RecipeForm, { existing, suffix, language }: FormContext): Result<Recipe> => {
  const title = squeeze(form.title);
  if (!title) {
    return fail('recipe-title-empty');
  }
  const ingredients = parseRows(form.ingredients, language);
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
    category: squeeze(form.category) || language.words.category,
    months: [...form.months].sort((a, b) => a - b),
    meals: form.meals,
    balance: form.balance,
    servings: servings.value,
    servingsUnit: squeeze(form.servingsUnit) || language.words.servingsUnit,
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
