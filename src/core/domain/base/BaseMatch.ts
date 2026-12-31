import { RecipeParts } from '@/core/domain/notebook/RecipeParts';
import type { Recipe } from '@/core/domain/recipe/model';
import { sameContent } from '@/core/shared/sameContent';
import type { BaseMatchInterface } from './interface';

export class BaseMatch implements BaseMatchInterface {
  readonly #base: Map<string, Recipe>;

  constructor(base: Recipe[]) {
    this.#base = new Map(base.map((recipe) => [recipe.id, recipe]));
  }

  matches(recipe: Recipe): boolean {
    const original = this.#base.get(recipe.id);
    return original !== undefined && sameContent(this.#comparable(original), this.#comparable(recipe));
  }

  #comparable(recipe: Recipe) {
    const {
      history: _history,
      keepPrivate: _keepPrivate,
      copiedFrom: _copiedFrom,
      ...content
    } = new RecipeParts(recipe).content;
    return content;
  }
}
