import {
  categoriesOf,
  filterRecipes,
  isFiltering,
  NO_FILTERS,
  RECIPE_SORTS,
  reversedSort,
  sortRecipes,
} from '@/core/recettes/filters';
import { isInSeason, seasonPeriods } from '@/core/recettes/season';
import { line, recipe } from '../../support/fixtures';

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
const ids = (list: { id: string }[]) => list.map(({ id }) => id);

describe('filterRecipes', () => {
  it('cherche sans accent dans le titre et les ingrédients', () => {
    expect(ids(filterRecipes(all, { ...NO_FILTERS, text: 'veloute' }, 12))).toEqual(['veloute']);
    expect(ids(filterRecipes(all, { ...NO_FILTERS, text: 'TOMATE' }, 12))).toEqual(['gaspacho']);
  });

  it('demande tous les mots, dans n’importe quel ordre', () => {
    expect(ids(filterRecipes(all, { ...NO_FILTERS, text: 'sesame cookies' }, 12))).toEqual(['cookies']);
  });

  it('garde la saison du mois en cours', () => {
    expect(ids(filterRecipes(all, { ...NO_FILTERS, inSeason: true }, 12))).toEqual(['veloute', 'cookies']);
  });

  it('cumule catégorie, temps et repas', () => {
    expect(ids(filterRecipes(all, { ...NO_FILTERS, category: 'Soupes', maxMinutes: 30 }, 12))).toEqual([
      'gaspacho',
    ]);
    expect(ids(filterRecipes(all, { ...NO_FILTERS, meal: 'diner' }, 12))).toEqual(['gaspacho']);
  });
});

describe('sortRecipes', () => {
  it.each([
    ['title', ['cookies', 'gaspacho', 'veloute']],
    ['titleReversed', ['veloute', 'gaspacho', 'cookies']],
    ['quickest', ['gaspacho', 'veloute', 'cookies']],
    ['longest', ['cookies', 'veloute', 'gaspacho']],
  ] as const)('classe selon « %s »', (sort, expected) => {
    expect(ids(sortRecipes(all, sort))).toEqual(expected);
  });

  it('garde les recettes sans date à la fin, dans les deux sens', () => {
    expect(ids(sortRecipes(all, 'recent'))).toEqual(['veloute', 'cookies', 'gaspacho']);
    expect(ids(sortRecipes(all, 'forgotten'))).toEqual(['cookies', 'veloute', 'gaspacho']);
  });

  it('revient au tri de départ quand on inverse deux fois', () => {
    for (const sort of RECIPE_SORTS) {
      expect(reversedSort(sort)).not.toBe(sort);
      expect(reversedSort(reversedSort(sort))).toBe(sort);
    }
  });
});

it('compte les recettes par catégorie', () => {
  expect(categoriesOf(all)).toEqual([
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
  });

  it('aucun une fois le dernier critère retiré', () => {
    const chosen = { ...NO_FILTERS, category: 'Soupes' };
    expect(isFiltering({ ...chosen, category: null })).toBe(false);
  });
});
