import type { Recipe } from '../recettes/model';
import type { BaseCandidatesInterface, RecipeCollection } from './interface';

export class BaseCandidates implements BaseCandidatesInterface {
  readonly #collection: RecipeCollection;

  constructor(collection: RecipeCollection) {
    this.#collection = collection;
  }

  get recipes(): Recipe[] {
    const { base, recipes } = this.#collection;
    const shared = new Set(base.map(({ id }) => id));
    return recipes.filter(({ id }) => !shared.has(id));
  }
}
