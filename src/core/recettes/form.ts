import { fail, ok, type Result } from '../shared/errors';
import { slug, squeeze } from '../shared/text';
import type { Balance, Meal, Recipe } from './model';
import { ingredientToText, parseIngredientLine } from './parseIngredient';

/** Saisie telle qu'à l'écran : un ingrédient par ligne, une étape par paragraphe. */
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
  ingredients: string;
  steps: string;
};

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
  ingredients: '',
  steps: '',
});

const numberField = (value: number | null): string => (value === null ? '' : String(value));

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
  ingredients: recipe.ingredients.map(ingredientToText).join('\n'),
  steps: recipe.steps.join('\n\n'),
});

const parseCount = (text: string): Result<number | null> => {
  const clean = text.trim();
  if (!clean) {
    return ok(null);
  }
  const value = Number(clean);
  return Number.isInteger(value) && value > 0 && value < 10000 ? ok(value) : fail('recipe-number-invalid');
};

const newId = (title: string, takenIds: string[]): string => {
  const base = slug(title) || 'recette';
  let id = base;
  for (let copy = 2; takenIds.includes(id); copy += 1) {
    id = `${base}-${copy}`;
  }
  return id;
};

const BLANK: Omit<Recipe, 'id' | 'title' | 'category' | 'ingredients' | 'steps'> = {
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
  adaptedSteps: [],
  suggestions: [],
  notes: [],
  healthNotes: [],
  freeNote: '',
  nutrition: null,
  lastCooked: null,
  cookedOn: [],
};

/** Une ligne d'ingrédient non modifiée garde sa variante et son groupe, que le formulaire ne montre pas. */
const parseIngredients = (text: string, existing: Recipe | null) => {
  const known = new Map(existing?.ingredients.map((line) => [ingredientToText(line), line]));
  return text.split('\n').flatMap((line) => known.get(line.trim()) ?? parseIngredientLine(line) ?? []);
};

type FormContext = { existing: Recipe | null; takenIds: string[] };

export const fromForm = (form: RecipeForm, { existing, takenIds }: FormContext): Result<Recipe> => {
  const title = squeeze(form.title);
  if (!title) {
    return fail('recipe-title-empty');
  }
  const ingredients = parseIngredients(form.ingredients, existing);
  if (ingredients.length === 0) {
    return fail('recipe-ingredients-empty');
  }
  const steps = form.steps
    .split(/\n\s*\n/)
    .map((step) => step.trim())
    .filter(Boolean);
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
    id: existing?.id ?? newId(title, takenIds),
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
    ingredients,
    steps,
  });
};
