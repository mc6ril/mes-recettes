import type { CatalogueIngredient } from '@/core/domain/ingredients/model';
import type { Nutrition, Recipe } from '@/core/domain/recipe/model';

/** Apports pour 100 g ; `ciqual` : aliment choisi dans la table de l'Anses, null si estimé à la main. */
export type IngredientNutrition = {
  id: string;
  ciqual: { code: number; name: string } | null;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  saturated: number;
  fiber: number;
  /** Compte dans les fruits et légumes, selon les groupes de Ciqual. */
  produce?: boolean;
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

/** Apports d'une portion ; `produce` : grammes de fruits et légumes. */
export type Intake = Nutrition & { saturated: number; fiber: number; produce: number };

/** Grammes apportés par un ingrédient. */
export type Contribution = { name: string; grams: number };

/** Part d'un ingrédient dans le total, en pour cent. */
export type Cause = { name: string; share: number };

/** `produce` et `fiber` en grammes, `protein` et `saturated` en pour cent des calories. */
export type Benchmark = {
  key: 'produce' | 'fiber' | 'protein' | 'saturated';
  value: number;
  target: number;
  level: 'good' | 'low' | 'high';
  /** Ingrédients qui pèsent le plus, si la valeur est trop haute. */
  causes: Cause[];
};

export interface DishBenchmarksInterface {
  readonly all: Benchmark[];
}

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
      /** Vide si la recette n'est pas un plat ou si trop d'ingrédients manquent. */
      benchmarks: Benchmark[];
    };

export interface HighProteinInterface {
  matches(recipe: Recipe): boolean;
}

export interface RecipeNutritionInterface {
  readonly summary: NutritionSummary;
}
