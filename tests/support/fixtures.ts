import type { Friend } from '@/core/domain/friends/interface';
import type { Ingredient } from '@/core/domain/ingredients/model';
import type { IngredientLine, Recipe } from '@/core/domain/recipe/model';
import type { ExtraItem } from '@/core/domain/shopping/model';
import { IngredientText } from '@/core/use-cases/recipe/form/IngredientText';
import { type IngredientRow, newRow } from '@/core/use-cases/recipe/form/model';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

export const ingredient = (overrides: Partial<Ingredient> = {}): Ingredient => ({
  ingredientId: 'farine',
  name: 'farine',
  quantity: 100,
  quantityMax: null,
  unit: 'g',
  note: null,
  ...overrides,
});

export const line = (overrides: Partial<IngredientLine> = {}): IngredientLine => ({
  ...ingredient(),
  variant: null,
  group: null,
  ...overrides,
});

/** Article ajouté à la main. */
export const extra = (overrides: Partial<ExtraItem> = {}): ExtraItem => ({
  id: 'a',
  name: 'Éponges',
  amounts: [],
  ...overrides,
});

/** Ligne du formulaire, telle que rangée après la saisie de `text`. */
export const row = (text: string): IngredientRow => newRow(new IngredientText(text, kitchenLanguage).fields);

/** Recette fictive : chaque test ne précise que ce qui compte pour lui. */
export const recipe = (overrides: Partial<Recipe> = {}): Recipe => ({
  id: 'recette',
  title: 'Recette',
  category: 'Desserts',
  subcategory: null,
  months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  meals: [],
  balance: null,
  servings: 2,
  servingsMax: null,
  servingsUnit: 'personnes',
  totalMinutes: 30,
  prepMinutes: 15,
  drink: null,
  ingredients: [line()],
  utensils: [],
  steps: ['Mélangez.'],
  adaptedSteps: [],
  suggestions: [],
  notes: [],
  healthNotes: [],
  freeNote: '',
  nutrition: null,
  lastCooked: null,
  cookedOn: [],
  history: [],
  batchCooking: false,
  keepPrivate: false,
  copiedFrom: null,
  ...overrides,
});

export const friend = (overrides: Partial<Friend> = {}): Friend => ({
  id: 'voisins',
  name: 'Les voisins',
  recipes: [],
  awaiting: false,
  invitation: 'lien-voisins',
  ...overrides,
});
