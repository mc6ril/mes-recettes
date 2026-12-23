export type Meal = 'dejeuner' | 'diner' | 'entree';

export type Balance = 'equilibre' | 'plaisir' | 'mixte';

/**
 * Écart de la version adaptée d'une fiche : texte de remplacement, ingrédient retiré, ou ingrédient
 * qui n'existe que dans cette version.
 */
export type Adaptation = { kind: 'replace' | 'remove' | 'add'; text: string };

export type IngredientLine = {
  ingredientId: string;
  name: string;
  quantity: number | null;
  quantityMax: number | null;
  unit: string | null;
  note: string | null;
  adaptation: Adaptation | null;
  group: string | null;
};

export type Nutrition = { kcal: number; carbs: number; protein: number; fat: number };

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
};

export const hasAdaptation = (recipe: Recipe): boolean =>
  recipe.adaptedSteps.length > 0 || recipe.ingredients.some(({ adaptation }) => adaptation !== null);

/** Nombre de notes d'une fiche, toutes sources confondues. */
export const noteCount = (recipe: Recipe): number =>
  recipe.notes.length +
  recipe.healthNotes.length +
  recipe.suggestions.length +
  (recipe.freeNote.trim() ? 1 : 0);
