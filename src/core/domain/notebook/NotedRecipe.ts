import type { Recipe } from '@/core/domain/recipe/model';
import type { Notebook, NotedRecipeInterface } from './interface';

export class NotedRecipe implements NotedRecipeInterface {
  readonly #recipe: Recipe;
  readonly #notebook: Partial<Notebook>;

  constructor(recipe: Recipe, notebook: Partial<Notebook>) {
    this.#recipe = recipe;
    this.#notebook = notebook;
  }

  get recipe(): Recipe {
    const { cookedOn = [], lastCooked, ...notes } = this.#notebook;
    const earlier = this.#recipe.cookedOn;
    return {
      ...this.#recipe,
      ...notes,
      lastCooked: lastCooked ?? this.#recipe.lastCooked,
      cookedOn: [...earlier, ...cookedOn.filter((day) => !earlier.includes(day))],
    };
  }
}
