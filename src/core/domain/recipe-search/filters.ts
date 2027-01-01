import type { HighProteinInterface } from '@/core/domain/nutrition/interface';
import type { Meal, Recipe } from '@/core/domain/recipe/model';
import { isInSeason } from '@/core/domain/recipe/season';
import { RecipeVariant } from '@/core/domain/variants/RecipeVariant';
import type { TextOrder } from '@/core/shared/text';
import { fold } from '@/core/shared/text';

export type RecipeFilters = {
  text: string;
  category: string | null;
  inSeason: boolean;
  maxMinutes: number | null;
  meal: Meal | null;
  /** Identifiant d'un foyer ami, ou `ALL_FRIENDS`. */
  friendId: string | null;
  /** Seulement les recettes du foyer ; exclut `friendId`. */
  ours: boolean;
  batchCooking: boolean;
  highProtein: boolean;
};

export const NO_FILTERS: RecipeFilters = {
  text: '',
  category: null,
  inSeason: false,
  maxMinutes: null,
  meal: null,
  friendId: null,
  ours: false,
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
  ours,
  batchCooking,
  highProtein,
}: RecipeFilters): boolean =>
  text !== '' ||
  inSeason ||
  ours ||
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

export const categoriesOf = (recipes: Recipe[], compare: TextOrder): { name: string; count: number }[] => {
  const counts = new Map<string, number>();
  for (const { category } of recipes) {
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => compare(a.name, b.name));
};
