import type { Recipe } from '@/core/domain/recipe/model';
import type { HouseholdShelves } from '@/core/domain/recipe-book/interface';
import type { BaseCandidatesInterface } from './interface';

export class BaseCandidates implements BaseCandidatesInterface {
  readonly #collection: HouseholdShelves;

  constructor(collection: HouseholdShelves) {
    this.#collection = collection;
  }

  get recipes(): Recipe[] {
    const { base, recipes, ownIds } = this.#collection;
    const shared = new Set(base.map(({ id }) => id));
    const own = new Set(ownIds);
    return recipes.filter(({ id, copiedFrom }) => own.has(id) && !shared.has(id) && copiedFrom === null);
  }
}
