import type { Recipe } from '@/core/domain/recipe/model';
import type { TextOrder } from '@/core/shared/text';

export const SORT_CRITERIA = ['title', 'lastCooked', 'duration'] as const;

export type SortCriterion = (typeof SORT_CRITERIA)[number];

export type RecipeSort = { criterion: SortCriterion; reversed: boolean };

export const BY_TITLE: RecipeSort = { criterion: 'title', reversed: false };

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
