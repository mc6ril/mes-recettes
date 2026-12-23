import { fold } from '../shared/text';
import type { Meal, Recipe } from './model';
import { isInSeason } from './season';

export type RecipeFilters = {
  text: string;
  category: string | null;
  inSeason: boolean;
  maxMinutes: number | null;
  meal: Meal | null;
};

export type RecipeSort = 'title' | 'forgotten' | 'recent' | 'quickest';

export const NO_FILTERS: RecipeFilters = {
  text: '',
  category: null,
  inSeason: false,
  maxMinutes: null,
  meal: null,
};

const searchable = new WeakMap<Recipe, string>();

const searchText = (recipe: Recipe): string => {
  const known = searchable.get(recipe);
  if (known !== undefined) {
    return known;
  }
  const text = fold(
    [
      recipe.title,
      recipe.category,
      recipe.subcategory ?? '',
      ...recipe.ingredients.map(({ name }) => name),
    ].join(' '),
  );
  searchable.set(recipe, text);
  return text;
};

/** Tous les critères se cumulent ; une recette sans durée ou sans repas indiqué sort du filtre concerné. */
export const filterRecipes = (recipes: Recipe[], filters: RecipeFilters, month: number): Recipe[] => {
  const words = fold(filters.text).split(/\s+/).filter(Boolean);
  return recipes.filter(
    (recipe) =>
      (filters.category === null || recipe.category === filters.category) &&
      (!filters.inSeason || isInSeason(recipe.months, month)) &&
      (filters.maxMinutes === null ||
        (recipe.totalMinutes !== null && recipe.totalMinutes <= filters.maxMinutes)) &&
      (filters.meal === null || recipe.meals.includes(filters.meal)) &&
      words.every((word) => searchText(recipe).includes(word)),
  );
};

const byTitle = (a: Recipe, b: Recipe): number =>
  a.title.localeCompare(b.title, 'fr', { sensitivity: 'base' });

/** Les valeurs absentes vont à la fin, quel que soit le sens. */
const nullsLast =
  <T>(read: (recipe: Recipe) => T | null, compare: (a: T, b: T) => number) =>
  (a: Recipe, b: Recipe): number => {
    const [left, right] = [read(a), read(b)];
    if (left === null || right === null) {
      return left === right ? byTitle(a, b) : left === null ? 1 : -1;
    }
    return compare(left, right) || byTitle(a, b);
  };

const lastCooked = (recipe: Recipe) => recipe.lastCooked;

const COMPARATORS: Record<RecipeSort, (a: Recipe, b: Recipe) => number> = {
  title: byTitle,
  forgotten: nullsLast(lastCooked, (a, b) => a.localeCompare(b)),
  recent: nullsLast(lastCooked, (a, b) => b.localeCompare(a)),
  quickest: nullsLast(
    (recipe) => recipe.totalMinutes,
    (a, b) => a - b,
  ),
};

export const sortRecipes = (recipes: Recipe[], sort: RecipeSort): Recipe[] =>
  [...recipes].sort(COMPARATORS[sort]);

export const categoriesOf = (recipes: Recipe[]): { name: string; count: number }[] => {
  const counts = new Map<string, number>();
  for (const { category } of recipes) {
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
};
