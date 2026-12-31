import type { TextOrder } from '@/core/shared/text';
import { fold } from '@/core/shared/text';
import catalogue from './catalogue.json';
import type { IngredientCatalogueInterface } from './interface';
import { AISLES, type AisleId, type CatalogueIngredient, type IngredientNames, OTHER_AISLE } from './model';

export class IngredientCatalogue implements IngredientCatalogueInterface {
  readonly #compare: TextOrder;
  readonly #byId = new Map<string, CatalogueIngredient>();
  readonly #byKey = new Map<string, CatalogueIngredient>();

  /** `languages` : la langue choisie d'abord ; les suivantes complètent les noms qui lui manquent. */
  constructor(languages: IngredientNames[], compare: TextOrder) {
    this.#compare = compare;
    for (const { id, aisle } of catalogue) {
      const name = languages.find((names) => names[id])?.[id]?.name;
      if (name !== undefined) {
        this.#byId.set(id, { id, name, aisle: AISLES.find((known) => known === aisle) ?? OTHER_AISLE });
      }
    }
    for (const names of languages) {
      this.#learn(names, ({ name }) => [name]);
      this.#learn(names, ({ aliases = [] }) => aliases);
    }
  }

  get all(): CatalogueIngredient[] {
    return [...this.#byId.values()].sort((a, b) => this.#compare(a.name, b.name));
  }

  find(name: string): CatalogueIngredient | null {
    return this.#byKey.get(this.#keyOf(name)) ?? null;
  }

  named(id: string): CatalogueIngredient | null {
    return this.#byId.get(id) ?? null;
  }

  aisleOf(id: string): AisleId {
    return this.#byId.get(id)?.aisle ?? OTHER_AISLE;
  }

  search(text: string, limit: number): CatalogueIngredient[] {
    const key = this.#keyOf(text);
    if (!key) {
      return [];
    }
    return [...this.#byId.values()]
      .map((ingredient) => ({ ingredient, order: this.#rank(ingredient, key) }))
      .filter(({ order }) => order < 3)
      .sort((a, b) => a.order - b.order || this.#compare(a.ingredient.name, b.ingredient.name))
      .slice(0, limit)
      .map(({ ingredient }) => ingredient);
  }

  #learn(names: IngredientNames, read: (entry: { name: string; aliases?: string[] }) => string[]) {
    for (const [id, ingredient] of this.#byId) {
      const entry = names[id];
      for (const word of entry ? read(entry) : []) {
        const key = this.#keyOf(word);
        if (!this.#byKey.has(key)) {
          this.#byKey.set(key, ingredient);
        }
      }
    }
  }

  #rank({ name }: CatalogueIngredient, key: string): number {
    const known = this.#keyOf(name);
    if (known === key) {
      return 0;
    }
    return known.startsWith(key) ? 1 : known.includes(key) ? 2 : 3;
  }

  /** Clé de rapprochement : sans accent, ponctuation ni pluriel. */
  #keyOf(name: string): string {
    return fold(name)
      .replace(/["*«»(),]/g, ' ')
      .replace(/\s+%/g, '%')
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.replace(/([a-z]{2})[sx](?=-|$)/g, '$1'))
      .join(' ');
  }
}
