import type { Dish, IngredientLine } from '@/core/domain/recipe/model';
import { RecipeVariant } from '@/core/domain/variants/RecipeVariant';
import { slug } from '@/core/shared/text';
import { DishBenchmarks } from './DishBenchmarks';
import { IngredientWeight } from './IngredientWeight';
import type {
  Contribution,
  Intake,
  Macros,
  NutritionSummary,
  NutritionTableInterface,
  RecipeNutritionInterface,
} from './interface';

const KCAL_PER_GRAM: Macros = { protein: 4, carbs: 4, fat: 9 };

const MAX_MISSING_SHARE = 0.25;

const NOTICEABLE_KCAL = 10;

const NOTHING: Intake = { kcal: 0, protein: 0, carbs: 0, fat: 0, saturated: 0, fiber: 0, produce: 0 };

/** Catégories qui ne font pas un repas : les repères d'un plat n'y ont pas de sens. */
const NOT_A_DISH = new Set([
  'aperitif',
  'apero',
  'basique',
  'dessert',
  'desserts',
  'fromage',
  'petit-dejeuner',
]);

type Count = { total: Intake; saturatedBy: Contribution[]; estimated: string[]; missing: string[] };

export class RecipeNutrition implements RecipeNutritionInterface {
  readonly #recipe: Dish;
  readonly #table: NutritionTableInterface;

  constructor(recipe: Dish, table: NutritionTableInterface) {
    this.#recipe = recipe;
    this.#table = table;
  }

  get summary(): NutritionSummary {
    const { nutrition, ingredients } = this.#recipe;
    const lines = new RecipeVariant(this.#recipe).used;
    const count = this.#count(lines);
    const covered = count.total.kcal > 0 && count.missing.length <= lines.length * MAX_MISSING_SHARE;
    if (nutrition) {
      const total = { ...count.total, ...nutrition };
      return this.#ready('sheet', { ...count, total, estimated: [], missing: [] }, [], covered);
    }
    if (!covered) {
      return { status: 'incomplete', missing: count.missing };
    }
    const unclear = ingredients.filter(({ variant }) => variant?.kind === 'unclear');
    return this.#ready(
      'computed',
      count,
      unclear.map(({ name }) => name),
      covered,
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
    const saturatedBy: Contribution[] = [];
    const estimated = new Set<string>();
    const missing = new Set<string>();
    for (const line of lines) {
      const added = this.#nutritionOf(line);
      if (!added) {
        missing.add(line.name);
        continue;
      }
      total = this.#sum(total, added);
      saturatedBy.push({ name: line.name, grams: added.saturated });
      if (line.quantity === null && added.kcal / this.#servings >= NOTICEABLE_KCAL) {
        estimated.add(line.name);
      }
    }
    return { total, saturatedBy, estimated: [...estimated], missing: [...missing] };
  }

  #nutritionOf(line: IngredientLine): Intake | null {
    const record = this.#table.find(line.ingredientId);
    const grams = record && new IngredientWeight(line, record, this.#servings).grams;
    return record === null || grams === null
      ? null
      : this.#scale({ ...record, produce: record.produce ? 100 : 0 }, grams / 100);
  }

  #ready(
    source: 'sheet' | 'computed',
    { total, saturatedBy, estimated, missing }: Count,
    unclear: string[],
    covered: boolean,
  ): NutritionSummary {
    const intake = this.#scale(total, 1 / this.#servings);
    const { kcal, protein, carbs, fat } = intake;
    const grams = { protein, carbs, fat };
    const comparable = covered && !NOT_A_DISH.has(slug(this.#recipe.category));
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
      benchmarks: comparable ? new DishBenchmarks(intake, this.#byServing, saturatedBy).all : [],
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

  #sum(a: Intake, b: Intake): Intake {
    return {
      kcal: a.kcal + b.kcal,
      protein: a.protein + b.protein,
      carbs: a.carbs + b.carbs,
      fat: a.fat + b.fat,
      saturated: a.saturated + b.saturated,
      fiber: a.fiber + b.fiber,
      produce: a.produce + b.produce,
    };
  }

  #scale({ kcal, protein, carbs, fat, saturated, fiber, produce }: Intake, factor: number): Intake {
    return {
      kcal: kcal * factor,
      protein: protein * factor,
      carbs: carbs * factor,
      fat: fat * factor,
      saturated: saturated * factor,
      fiber: fiber * factor,
      produce: produce * factor,
    };
  }
}
