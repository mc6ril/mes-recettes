import type { Recipe } from '../recettes/model';
import { BaseMatch } from './BaseMatch';
import type { BaseAdoptionInterface, HouseholdShelves } from './interface';

export class BaseAdoption implements BaseAdoptionInterface {
  readonly #collection: HouseholdShelves;

  constructor(collection: HouseholdShelves) {
    this.#collection = collection;
  }

  get recipes(): Recipe[] {
    const { base, ownIds, recipes } = this.#collection;
    const match = new BaseMatch(base);
    const own = new Set(ownIds);
    return recipes.filter((recipe) => own.has(recipe.id) && match.matches(recipe));
  }
}
