import { BaseCandidates } from '@/core/domain/base/BaseCandidates';
import { BasePublication } from '@/core/domain/base/BasePublication';
import type { Recipe } from '@/core/domain/recipe/model';
import type { HouseholdShelves } from '@/core/domain/recipe-book/interface';
import type { SharedChanges, SharedContents, SharedRecipesInterface } from './interface';

export const MAX_SHARED_BYTES = 900_000;

export class SharedRecipes implements SharedRecipesInterface {
  readonly contents: SharedContents = new Map();
  readonly left: Recipe[] = [];
  readonly #encoder = new TextEncoder();

  constructor(shelves: HouseholdShelves) {
    const shareable = new BaseCandidates(shelves).recipes
      .filter(({ keepPrivate }) => !keepPrivate)
      .map((recipe) => ({ recipe, rank: this.#rank(recipe) }))
      .sort((a, b) => Number(a.rank > b.rank) - Number(a.rank < b.rank))
      .map(({ recipe }) => recipe);
    let used = 0;
    for (const recipe of shareable) {
      const content = this.#content(recipe);
      const size = this.#size(recipe.id) + this.#size(content);
      if (used + size > MAX_SHARED_BYTES) {
        this.left.push(recipe);
        continue;
      }
      used += size;
      this.contents.set(recipe.id, content);
    }
  }

  changesSince(before: SharedRecipesInterface): SharedChanges {
    const changes: SharedChanges = new Map();
    for (const [id, content] of this.contents) {
      if (before.contents.get(id) !== content) {
        changes.set(id, content);
      }
    }
    for (const id of before.contents.keys()) {
      if (!this.contents.has(id)) {
        changes.set(id, null);
      }
    }
    return changes;
  }

  #rank({ id, history }: Recipe): string {
    const first = history[0];
    const createdAt = first?.changes.some(({ kind }) => kind === 'created') ? first.at : '';
    return `${createdAt} ${id}`;
  }

  #content(recipe: Recipe): string {
    const {
      keepPrivate: _keepPrivate,
      copiedFrom: _copiedFrom,
      ...content
    } = new BasePublication(recipe).recipe;
    return JSON.stringify(content, (_key, value: unknown) => this.#sorted(value));
  }

  #sorted(value: unknown): unknown {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)))
      : value;
  }

  #size(text: string): number {
    return this.#encoder.encode(text).length + 1;
  }
}
