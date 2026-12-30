import type { TextOrder } from '../langue/interface';
import type { HighProteinInterface } from '../nutrition/interface';
import { fold } from '../shared/text';
import { RecipeVariant } from '../variantes/RecipeVariant';
import type { Meal, Recipe } from './model';
import { isInSeason } from './season';

export type RecipeFilters = {
  text: string;
  category: string | null;
  inSeason: boolean;
  maxMinutes: number | null;
  meal: Meal | null;
  /** Identifiant d'un foyer ami, ou `ALL_FRIENDS`. */
  friendId: string | null;
  batchCooking: boolean;
  highProtein: boolean;
};

export const SORT_CRITERIA = ['title', 'lastCooked', 'duration'] as const;

export type SortCriterion = (typeof SORT_CRITERIA)[number];

export type RecipeSort = { criterion: SortCriterion; reversed: boolean };

export const BY_TITLE: RecipeSort = { criterion: 'title', reversed: false };

export const NO_FILTERS: RecipeFilters = {
  text: '',
  category: null,
  inSeason: false,
  maxMinutes: null,
  meal: null,
  friendId: null,
  batchCooking: false,
  highProtein: false,
};

export const isFiltering = ({
  text,
  category,
  inSeason,
  maxMinutes,
  meal,
  friendId,
  batchCooking,
  highProtein,
}: RecipeFilters): boolean =>
  text !== '' ||
  inSeason ||
  batchCooking ||
  highProtein ||
  [category, maxMinutes, meal, friendId].some((criterion) => criterion !== null);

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
      ...new RecipeVariant(recipe).used.map(({ name }) => name),
    ].join(' '),
  );
  searchable.set(recipe, text);
  return text;
};

/** Tous les critères se cumulent ; une recette sans durée ou sans repas indiqué sort du filtre concerné. */
export const filterRecipes = (
  recipes: Recipe[],
  filters: RecipeFilters,
  month: number,
  highProtein: HighProteinInterface,
): Recipe[] => {
  const words = fold(filters.text).split(/\s+/).filter(Boolean);
  return recipes.filter(
    (recipe) =>
      (filters.category === null || recipe.category === filters.category) &&
      (!filters.inSeason || isInSeason(recipe.months, month)) &&
      (filters.maxMinutes === null ||
        (recipe.totalMinutes !== null && recipe.totalMinutes <= filters.maxMinutes)) &&
      (filters.meal === null || recipe.meals.includes(filters.meal)) &&
      (!filters.batchCooking || recipe.batchCooking) &&
      words.every((word) => searchText(recipe).includes(word)) &&
      (!filters.highProtein || highProtein.matches(recipe)),
  );
};

type RecipeOrder = (a: Recipe, b: Recipe) => number;

/** Les valeurs absentes vont à la fin, quel que soit le sens. */
const nullsLast =
  <T>(
    read: (recipe: Recipe) => T | null,
    compare: (a: T, b: T) => number,
    byTitle: RecipeOrder,
  ): RecipeOrder =>
  (a, b) => {
    const [left, right] = [read(a), read(b)];
    if (left === null || right === null) {
      return left === right ? byTitle(a, b) : left === null ? 1 : -1;
    }
    return compare(left, right) || byTitle(a, b);
  };

const lastCooked = (recipe: Recipe) => recipe.lastCooked;
const duration = (recipe: Recipe) => recipe.totalMinutes;

const COMPARATORS: Record<SortCriterion, (direction: 1 | -1, byTitle: RecipeOrder) => RecipeOrder> = {
  title: (direction, byTitle) => (a, b) => direction * byTitle(a, b),
  lastCooked: (direction, byTitle) =>
    nullsLast(lastCooked, (a, b) => direction * (Number(b > a) - Number(b < a)), byTitle),
  duration: (direction, byTitle) => nullsLast(duration, (a, b) => direction * (a - b), byTitle),
};

export const sortRecipes = (
  recipes: Recipe[],
  { criterion, reversed }: RecipeSort,
  compare: TextOrder,
): Recipe[] =>
  [...recipes].sort(COMPARATORS[criterion](reversed ? -1 : 1, (a, b) => compare(a.title, b.title)));

export const categoriesOf = (recipes: Recipe[], compare: TextOrder): { name: string; count: number }[] => {
  const counts = new Map<string, number>();
  for (const { category } of recipes) {
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => compare(a.name, b.name));
};
