import type { Recipe } from '@/core/domain/recipe/model';
import type { TextOrder } from '@/core/shared/text';
import { dayKey } from '@/core/shared/time';
import {
  type PlannedRecipe,
  WEEK_MEALS,
  type WeekDay,
  type WeekPlanInterface,
  type WeekRecipe,
  type WeekShown,
} from './interface';

const DAYS_IN_WEEK = 7;

type WeekPlanInput = { week: WeekRecipe[]; recipes: Recipe[]; compare: TextOrder };

type WeekPlanPeriod = { today: string; shown: WeekShown };

export class WeekPlan implements WeekPlanInterface {
  readonly #planned: PlannedRecipe[];
  readonly #today: string;
  readonly #shown: WeekShown;
  readonly #dayKeys: string[];

  constructor({ week, recipes, compare }: WeekPlanInput, { today, shown }: WeekPlanPeriod) {
    const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
    this.#planned = week
      .flatMap(({ recipeId, servings, slot }) => {
        const recipe = byId.get(recipeId);
        return recipe ? [{ recipe, servings, slot }] : [];
      })
      .sort((a, b) => compare(a.recipe.title, b.recipe.title));
    this.#today = today;
    this.#shown = shown;
    const [year = 0, month = 1, date = 1] = today.split('-').map(Number);
    const sinceMonday = (new Date(year, month - 1, date).getDay() + DAYS_IN_WEEK - 1) % DAYS_IN_WEEK;
    this.#dayKeys = Array.from({ length: 2 * DAYS_IN_WEEK }, (_, offset) =>
      dayKey(new Date(year, month - 1, date - sinceMonday + offset)),
    );
  }

  get days(): WeekDay[] {
    const first = this.#shown === 'current' ? 0 : DAYS_IN_WEEK;
    return this.#dayKeys.slice(first, first + DAYS_IN_WEEK).map((day) => ({
      day,
      past: day < this.#today,
      meals: WEEK_MEALS.map((meal) => ({
        meal,
        planned: this.#planned.filter(({ slot }) => slot?.day === day && slot.meal === meal),
      })),
    }));
  }

  get unplaced(): PlannedRecipe[] {
    return this.#planned.filter(({ slot }) => slot === null || !this.#dayKeys.includes(slot.day));
  }

  get empty(): boolean {
    return this.#planned.length === 0;
  }
}
