import type { KitchenLanguage } from '@/core/domain/language/interface';
import type { Recipe } from '@/core/domain/recipe/model';
import { fail, ok, type Result } from '@/core/shared/errors';
import { slug, squeeze } from '@/core/shared/text';
import type { RecipeForm } from './model';
import { parseRows } from './parseIngredients';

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
