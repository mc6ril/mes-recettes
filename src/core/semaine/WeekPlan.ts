import type { Recipe } from '../recettes/model';
import { dayKey } from '../shared/time';
import type { PlannedRecipe, WeekDay, WeekMeal, WeekPlanInterface, WeekRecipe } from './interface';

const DAYS_SHOWN = 7;

const MEALS: WeekMeal[] = ['dejeuner', 'diner'];

type WeekPlanInput = { week: WeekRecipe[]; recipes: Recipe[] };

export class WeekPlan implements WeekPlanInterface {
  readonly #planned: PlannedRecipe[];
  readonly #dayKeys: string[];

  constructor({ week, recipes }: WeekPlanInput, today: string) {
    const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
    this.#planned = week
      .flatMap(({ recipeId, servings, slot }) => {
        const recipe = byId.get(recipeId);
        return recipe ? [{ recipe, servings, slot }] : [];
      })
      .sort((a, b) => a.recipe.title.localeCompare(b.recipe.title, 'fr'));
    const [year = 0, month = 1, day = 1] = today.split('-').map(Number);
    this.#dayKeys = Array.from({ length: DAYS_SHOWN }, (_, offset) =>
      dayKey(new Date(year, month - 1, day + offset)),
    );
  }

  get days(): WeekDay[] {
    return this.#dayKeys.map((day) => ({
      day,
      meals: MEALS.map((meal) => ({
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
