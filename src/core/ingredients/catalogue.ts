import { fold } from '../shared/text';
import catalogue from './catalogue.json';
import { type CatalogueIngredient, OTHER_AISLE } from './model';

const INGREDIENTS: CatalogueIngredient[] = catalogue;

/** Clé de rapprochement : sans accent, ponctuation ni pluriel. */
const keyOf = (name: string): string =>
  fold(name)
    .replace(/["*«»(),]/g, ' ')
    .replace(/\s+%/g, '%')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.replace(/([a-z]{2})[sx](?=-|$)/g, '$1'))
    .join(' ');

const byId = new Map(INGREDIENTS.map((ingredient) => [ingredient.id, ingredient]));

const byKey = new Map<string, CatalogueIngredient>();
for (const ingredient of INGREDIENTS) {
  byKey.set(keyOf(ingredient.name), ingredient);
}
for (const ingredient of INGREDIENTS) {
  for (const alias of ingredient.aliases ?? []) {
    const key = keyOf(alias);
    if (!byKey.has(key)) {
      byKey.set(key, ingredient);
    }
  }
}

export const findIngredient = (name: string): CatalogueIngredient | null => byKey.get(keyOf(name)) ?? null;

export const allIngredients = (): CatalogueIngredient[] =>
  [...INGREDIENTS].sort((a, b) => a.name.localeCompare(b.name, 'fr'));

export const ingredientById = (id: string): CatalogueIngredient | null => byId.get(id) ?? null;

export const aisleOf = (id: string): string => byId.get(id)?.aisle ?? OTHER_AISLE;

/** Suggestions de saisie : d'abord ce qui commence par le texte, puis ce qui le contient. */
export const searchIngredients = (text: string, limit: number): CatalogueIngredient[] => {
  const key = keyOf(text);
  if (!key) {
    return [];
  }
  const rank = (ingredient: CatalogueIngredient): number => {
    const name = keyOf(ingredient.name);
    if (name === key) {
      return 0;
    }
    return name.startsWith(key) ? 1 : name.includes(key) ? 2 : 3;
  };
  return INGREDIENTS.map((ingredient) => ({ ingredient, order: rank(ingredient) }))
    .filter(({ order }) => order < 3)
    .sort((a, b) => a.order - b.order || a.ingredient.name.localeCompare(b.ingredient.name, 'fr'))
    .slice(0, limit)
    .map(({ ingredient }) => ingredient);
};
