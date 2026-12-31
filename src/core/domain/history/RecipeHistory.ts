import type { Recipe } from '@/core/domain/recipe/model';
import type { RecipeHistoryInterface, Signature } from './interface';
import { RecipeChanges } from './RecipeChanges';

const MAX_EDITS = 50;

export class RecipeHistory implements RecipeHistoryInterface {
  readonly #before: Recipe | null;
  readonly #after: Recipe;

  constructor(before: Recipe | null, after: Recipe) {
    this.#before = before;
    this.#after = after;
  }

  signed({ at, by }: Signature): Recipe {
    const changes = new RecipeChanges(this.#before, this.#after).all;
    return changes.length === 0
      ? this.#after
      : { ...this.#after, history: [...this.#after.history, { at, by, changes }].slice(-MAX_EDITS) };
  }
}
