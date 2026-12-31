import type { Recipe } from '@/core/domain/recipe/model';
import type { BasePublicationInterface } from './interface';

export class BasePublication implements BasePublicationInterface {
  readonly #recipe: Recipe;

  constructor(recipe: Recipe) {
    this.#recipe = recipe;
  }

  get recipe(): Recipe {
    return {
      ...this.#recipe,
      ingredients: this.#recipe.ingredients
        .filter(({ variant }) => variant?.kind !== 'add')
        .map((line) => ({ ...line, variant: null })),
      adaptedSteps: [],
      notes: [],
      healthNotes: [],
      suggestions: [],
      freeNote: '',
      lastCooked: null,
      cookedOn: [],
      history: [],
      keepPrivate: false,
      copiedFrom: null,
    };
  }
}
