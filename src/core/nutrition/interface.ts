import type { CatalogueIngredient } from '../ingredients/model';

/** Apports pour 100 g ; `ciqual` : aliment choisi dans la table de l'Anses, null si estimé à la main. */
export type IngredientNutrition = {
  id: string;
  ciqual: { code: number; name: string } | null;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Grammes par millilitre, pour les cuillères et les centilitres. */
  density?: number;
  /** Grammes par unité comptée : pièce, botte, tranche… */
  units?: Partial<Record<string, number>>;
  /** Grammes par portion quand la recette ne donne pas de quantité. */
  dose?: number;
};

export type IngredientSheet = CatalogueIngredient & { nutrition: IngredientNutrition | null };

export interface IngredientBookInterface {
  search(text: string): IngredientSheet[];
}

export interface NutritionTableInterface {
  find(ingredientId: string): IngredientNutrition | null;
}

export interface IngredientWeightInterface {
  readonly grams: number | null;
}

export type Macros = { protein: number; carbs: number; fat: number };

export type NutritionSummary =
  | { status: 'incomplete'; missing: string[] }
  | {
      status: 'ready';
      /** `sheet` : apports écrits sur la fiche, qui passent avant le calcul. */
      source: 'sheet' | 'computed';
      scope: 'serving' | 'recipe';
      kcal: number;
      grams: Macros;
      /** Part des calories, en pour cent ; le total fait 100. */
      shares: Macros;
      estimated: string[];
      missing: string[];
      unclear: string[];
    };

export interface RecipeNutritionInterface {
  readonly summary: NutritionSummary;
}
