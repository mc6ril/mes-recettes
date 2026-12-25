import type { Recipe } from '../recettes/model';
import { BaseMatch } from './BaseMatch';
import type { BaseAdoptionInterface, RecipeCollection } from './interface';

export class BaseAdoption implements BaseAdoptionInterface {
  readonly #collection: RecipeCollection;

  constructor(collection: RecipeCollection) {
    this.#collection = collection;
  }

  get recipes(): Recipe[] {
    const { base, ownIds, recipes } = this.#collection;
    const match = new BaseMatch(base);
    const own = new Set(ownIds);
    return recipes.filter((recipe) => own.has(recipe.id) && match.matches(recipe));
  }
}
