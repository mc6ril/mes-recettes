import { categoriesOf, filterRecipes, NO_FILTERS, sortRecipes } from '@/core/recettes/filters';
import { isInSeason, seasonLabel } from '@/core/recettes/season';
import { line, recipe } from '../support/fixtures';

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
  it('remonte les recettes oubliées, celles sans date à la fin', () => {
    expect(ids(sortRecipes(all, 'forgotten'))).toEqual(['cookies', 'veloute', 'gaspacho']);
  });

  it('classe par titre à la française et par durée', () => {
    expect(ids(sortRecipes(all, 'title'))).toEqual(['cookies', 'gaspacho', 'veloute']);
    expect(ids(sortRecipes(all, 'quickest'))).toEqual(['gaspacho', 'veloute', 'cookies']);
  });
});

it('compte les recettes par catégorie', () => {
  expect(categoriesOf(all)).toEqual([
    { name: 'Desserts', count: 1 },
    { name: 'Soupes', count: 2 },
  ]);
});

describe('saison', () => {
  it('résume les mois, à cheval sur l’année ou en plusieurs périodes', () => {
    expect(seasonLabel([1, 2, 9, 10, 11, 12])).toBe('Septembre à février');
    expect(seasonLabel([3, 4, 9])).toBe('Mars à avril, septembre');
    expect(seasonLabel([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).toBe('Toute l’année');
  });

  it('sans mois, une recette vaut toute l’année', () => {
    expect(isInSeason([], 5)).toBe(true);
  });
});
