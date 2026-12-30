export type Meal = 'dejeuner' | 'diner' | 'entree';

export type Balance = 'equilibre' | 'plaisir' | 'mixte';

export type NamedIngredient = { ingredientId: string; name: string; note: string | null };

/** `quantityMax` : haut d'une fourchette, « 2 à 3 ». */
export type Quantity = { quantity: number | null; quantityMax: number | null };

export type Ingredient = NamedIngredient & Quantity & { unit: string | null };

/**
 * Écart du foyer avec la recette d'origine. `unclear` : texte d'une ancienne fiche que l'app n'a pas su
 * convertir, à préciser dans le formulaire.
 */
export type Variant =
  | { kind: 'replace'; by: Ingredient[] }
  | { kind: 'remove' }
  | { kind: 'add' }
  | { kind: 'unclear'; text: string };

export type IngredientLine = Ingredient & { variant: Variant | null; group: string | null };

export type Nutrition = { kcal: number; carbs: number; protein: number; fat: number };

export type RecipeField =
  | 'title'
  | 'category'
  | 'months'
  | 'meals'
  | 'balance'
  | 'batchCooking'
  | 'servings'
  | 'times'
  | 'drink'
  | 'steps'
  | 'adaptedSteps';

export type RecipeChange =
  | { kind: 'created' }
  | { kind: 'added' | 'removed'; ingredient: Ingredient }
  | { kind: 'changed'; from: Ingredient; to: Ingredient }
  | { kind: 'field'; field: RecipeField };

export type RecipeEdit = { at: string; by: string; changes: RecipeChange[] };

export type Recipe = {
  id: string;
  title: string;
  category: string;
  subcategory: string | null;
  /** Mois de 1 à 12 ; vide vaut toute l'année. */
  months: number[];
  meals: Meal[];
  balance: Balance | null;
  servings: number | null;
  servingsMax: number | null;
  servingsUnit: string;
  totalMinutes: number | null;
  prepMinutes: number | null;
  drink: string | null;
  ingredients: IngredientLine[];
  utensils: string[];
  steps: string[];
  adaptedSteps: string[];
  suggestions: string[];
  notes: string[];
  healthNotes: string[];
  /** Note libre du foyer, modifiable depuis la fiche. */
  freeNote: string;
  nutrition: Nutrition | null;
  /** 2023-08 (fiche importée, jour inconnu) ou 2026-12-23. */
  lastCooked: string | null;
  cookedOn: string[];
  history: RecipeEdit[];
  /** Se prépare d'avance, en quantité. */
  batchCooking: boolean;
  keepPrivate: boolean;
  copiedFrom: string | null;
};

/** Nombre de notes d'une fiche, toutes sources confondues. */
export const noteCount = (recipe: Recipe): number =>
  recipe.notes.length +
  recipe.healthNotes.length +
  recipe.suggestions.length +
  (recipe.freeNote.trim() ? 1 : 0);

/** Ce qu'il faut d'une recette pour calculer ses apports, même en cours de saisie. */
export type Dish = Pick<Recipe, 'category' | 'servings' | 'servingsUnit' | 'ingredients' | 'nutrition'>;
