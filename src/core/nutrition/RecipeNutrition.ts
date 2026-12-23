import type { IngredientLine, Nutrition, Recipe } from '../recettes/model';
import { RecipeVariant } from '../variantes/RecipeVariant';
import { IngredientWeight } from './IngredientWeight';
import type {
  Macros,
  NutritionSummary,
  NutritionTableInterface,
  RecipeNutritionInterface,
} from './interface';

const KCAL_PER_GRAM: Macros = { protein: 4, carbs: 4, fat: 9 };

const MAX_MISSING_SHARE = 0.25;

const NOTICEABLE_KCAL = 10;

const NOTHING: Nutrition = { kcal: 0, protein: 0, carbs: 0, fat: 0 };

type Count = { total: Nutrition; estimated: string[]; missing: string[] };

export class RecipeNutrition implements RecipeNutritionInterface {
  readonly #recipe: Recipe;
  readonly #table: NutritionTableInterface;

  constructor(recipe: Recipe, table: NutritionTableInterface) {
    this.#recipe = recipe;
    this.#table = table;
  }

  get summary(): NutritionSummary {
    const { nutrition, ingredients } = this.#recipe;
    if (nutrition) {
      return this.#ready('sheet', { total: nutrition, estimated: [], missing: [] }, []);
    }
    const lines = new RecipeVariant(this.#recipe).used;
    const count = this.#count(lines);
    if (count.total.kcal === 0 || count.missing.length > lines.length * MAX_MISSING_SHARE) {
      return { status: 'incomplete', missing: count.missing };
    }
    const unclear = ingredients.filter(({ variant }) => variant?.kind === 'unclear');
    return this.#ready(
      'computed',
      count,
      unclear.map(({ name }) => name),
    );
  }

  get #byServing(): boolean {
    return this.#recipe.servings !== null && this.#recipe.servingsUnit !== 'g';
  }

  get #servings(): number {
    return this.#byServing ? (this.#recipe.servings ?? 1) : 1;
  }

  #count(lines: IngredientLine[]): Count {
    let total = NOTHING;
    const estimated = new Set<string>();
    const missing = new Set<string>();
    for (const line of lines) {
      const added = this.#nutritionOf(line);
      if (!added) {
        missing.add(line.name);
        continue;
      }
      total = this.#sum(total, added);
      if (line.quantity === null && added.kcal / this.#servings >= NOTICEABLE_KCAL) {
        estimated.add(line.name);
      }
    }
    return { total, estimated: [...estimated], missing: [...missing] };
  }

  #nutritionOf(line: IngredientLine): Nutrition | null {
    const record = this.#table.find(line.ingredientId);
    const grams = record && new IngredientWeight(line, record, this.#servings).grams;
    return record === null || grams === null ? null : this.#scale(record, grams / 100);
  }

  #ready(
    source: 'sheet' | 'computed',
    { total, estimated, missing }: Count,
    unclear: string[],
  ): NutritionSummary {
    const { kcal, ...grams } = this.#scale(total, 1 / this.#servings);
    return {
      status: 'ready',
      source,
      scope: this.#byServing ? 'serving' : 'recipe',
      kcal,
      grams,
      shares: this.#shares(grams),
      estimated,
      missing,
      unclear,
    };
  }

  #shares({ protein, carbs, fat }: Macros): Macros {
    const energy = {
      protein: protein * KCAL_PER_GRAM.protein,
      carbs: carbs * KCAL_PER_GRAM.carbs,
      fat: fat * KCAL_PER_GRAM.fat,
    };
    const sum = energy.protein + energy.carbs + energy.fat;
    if (sum === 0) {
      return { protein: 0, carbs: 0, fat: 0 };
    }
    const proteinShare = Math.round((energy.protein / sum) * 100);
    const upToCarbs = Math.round(((energy.protein + energy.carbs) / sum) * 100);
    return { protein: proteinShare, carbs: upToCarbs - proteinShare, fat: 100 - upToCarbs };
  }

  #sum(a: Nutrition, b: Nutrition): Nutrition {
    return {
      kcal: a.kcal + b.kcal,
      protein: a.protein + b.protein,
      carbs: a.carbs + b.carbs,
      fat: a.fat + b.fat,
    };
  }

  #scale({ kcal, protein, carbs, fat }: Nutrition, factor: number): Nutrition {
    return { kcal: kcal * factor, protein: protein * factor, carbs: carbs * factor, fat: fat * factor };
  }
}
