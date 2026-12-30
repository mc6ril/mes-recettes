import { BaseCandidates } from '../base/BaseCandidates';
import type { Recipe } from '../recipe/model';
import type { HouseholdShelves } from '../recipe-book/interface';
import type { ShareableRecipesInterface } from './interface';

export class ShareableRecipes implements ShareableRecipesInterface {
  readonly #shelves: HouseholdShelves;

  constructor(shelves: HouseholdShelves) {
    this.#shelves = shelves;
  }

  find(recipeId: string): Recipe | null {
    const candidates = new BaseCandidates(this.#shelves).recipes;
    return candidates.find(({ id, keepPrivate }) => id === recipeId && !keepPrivate) ?? null;
  }
}
