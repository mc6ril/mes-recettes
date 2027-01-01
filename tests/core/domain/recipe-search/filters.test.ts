import { line, recipe } from '@tests/support/fixtures';
import { isInSeason, seasonPeriods } from '@/core/domain/recipe/season';
import {
  categoriesOf,
  filterRecipes,
  isFiltering,
  NO_FILTERS,
  type RecipeFilters,
} from '@/core/domain/recipe-search/filters';
import { sortRecipes } from '@/core/domain/recipe-search/sort';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

const veloute = recipe({
  id: 'veloute',
  title: 'Velouté de potimarron',
  category: 'Soupes',
  months: [9, 10, 11, 12, 1, 2],
  totalMinutes: 40,
  lastCooked: '2024-11',
  ingredients: [line({ ingredientId: 'potimarron', name: 'potimarron' })],
});
const gaspacho = recipe({
  id: 'gaspacho',
  title: 'Gaspacho',
  category: 'Soupes',
  months: [6, 7, 8],
  totalMinutes: 15,
  meals: ['diner'],
  lastCooked: null,
  ingredients: [line({ ingredientId: 'tomate', name: 'tomates fraîches' })],
});
const cookies = recipe({
  id: 'cookies',
  title: 'Cookies au sésame',
  totalMinutes: 60,
  lastCooked: '2023-08',
});
const all = [veloute, gaspacho, cookies];
const nothingRich = { matches: () => false };
const visibleIn = (month: number, filters: RecipeFilters) => filterRecipes(all, filters, month, nothingRich);
const ids = (list: { id: string }[]) => list.map(({ id }) => id);

describe('filterRecipes', () => {
  it('cherche sans accent dans le titre et les ingrédients', () => {
    expect(ids(visibleIn(12, { ...NO_FILTERS, text: 'veloute' }))).toEqual(['veloute']);
    expect(ids(visibleIn(12, { ...NO_FILTERS, text: 'TOMATE' }))).toEqual(['gaspacho']);
  });

  it('demande tous les mots, dans n’importe quel ordre', () => {
    expect(ids(visibleIn(12, { ...NO_FILTERS, text: 'sesame cookies' }))).toEqual(['cookies']);
  });

  it('garde la saison du mois en cours', () => {
    expect(ids(visibleIn(12, { ...NO_FILTERS, inSeason: true }))).toEqual(['veloute', 'cookies']);
  });

  it('cumule catégorie, temps et repas', () => {
    expect(ids(visibleIn(12, { ...NO_FILTERS, category: 'Soupes', maxMinutes: 30 }))).toEqual(['gaspacho']);
    expect(ids(visibleIn(12, { ...NO_FILTERS, meal: 'diner' }))).toEqual(['gaspacho']);
  });
});

describe('batch cooking et protéines', () => {
  const chili = recipe({ id: 'chili', category: 'Viande', batchCooking: true });

  it('garde les recettes à préparer d’avance, quelle que soit leur catégorie', () => {
    const filters = { ...NO_FILTERS, batchCooking: true };
    expect(ids(filterRecipes([...all, chili], filters, 12, nothingRich))).toEqual(['chili']);
  });

  it('garde les recettes riches en protéines', () => {
    const richOnly = { matches: ({ id }: { id: string }) => id === 'chili' };
    const filters = { ...NO_FILTERS, highProtein: true };
    expect(ids(filterRecipes([...all, chili], filters, 12, richOnly))).toEqual(['chili']);
  });
});

describe('sortRecipes', () => {
  it.each([
    ['title', false, ['cookies', 'gaspacho', 'veloute']],
    ['title', true, ['veloute', 'gaspacho', 'cookies']],
    ['duration', false, ['gaspacho', 'veloute', 'cookies']],
    ['duration', true, ['cookies', 'veloute', 'gaspacho']],
  ] as const)('classe selon « %s », inversé : %s', (criterion, reversed, expected) => {
    expect(ids(sortRecipes(all, { criterion, reversed }, kitchenLanguage.compare))).toEqual(expected);
  });

  it('garde les recettes sans date à la fin, dans les deux sens', () => {
    expect(
      ids(sortRecipes(all, { criterion: 'lastCooked', reversed: false }, kitchenLanguage.compare)),
    ).toEqual(['veloute', 'cookies', 'gaspacho']);
    expect(
      ids(sortRecipes(all, { criterion: 'lastCooked', reversed: true }, kitchenLanguage.compare)),
    ).toEqual(['cookies', 'veloute', 'gaspacho']);
  });
});

it('compte les recettes par catégorie', () => {
  expect(categoriesOf(all, kitchenLanguage.compare)).toEqual([
    { name: 'Desserts', count: 1 },
    { name: 'Soupes', count: 2 },
  ]);
});

describe('saison', () => {
  it('réunit les mois, à cheval sur l’année ou en plusieurs périodes', () => {
    expect(seasonPeriods([1, 2, 9, 10, 11, 12])).toEqual([{ from: 9, to: 2 }]);
    expect(seasonPeriods([3, 4, 9])).toEqual([
      { from: 3, to: 4 },
      { from: 9, to: 9 },
    ]);
    expect(seasonPeriods([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).toEqual([]);
  });

  it('sans mois, une recette vaut toute l’année', () => {
    expect(isInSeason([], 5)).toBe(true);
  });
});

describe('filtres en cours', () => {
  it('aucun au départ', () => {
    expect(isFiltering(NO_FILTERS)).toBe(false);
  });

  it('un seul critère suffit', () => {
    expect(isFiltering({ ...NO_FILTERS, category: 'Soupes' })).toBe(true);
    expect(isFiltering({ ...NO_FILTERS, inSeason: true })).toBe(true);
    expect(isFiltering({ ...NO_FILTERS, text: 'riz' })).toBe(true);
    expect(isFiltering({ ...NO_FILTERS, batchCooking: true })).toBe(true);
    expect(isFiltering({ ...NO_FILTERS, highProtein: true })).toBe(true);
    expect(isFiltering({ ...NO_FILTERS, ours: true })).toBe(true);
  });

  it('aucun une fois le dernier critère retiré', () => {
    const chosen = { ...NO_FILTERS, category: 'Soupes' };
    expect(isFiltering({ ...chosen, category: null })).toBe(false);
  });
});
