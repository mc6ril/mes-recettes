import type { WeekRecipe } from '@/core/semaine/interface';
import { WeekPlan } from '@/core/semaine/WeekPlan';
import { recipe } from '../../support/fixtures';

const TODAY = '2026-12-29';

const RECIPES = [
  recipe({ id: 'cake', title: 'Cake' }),
  recipe({ id: 'quiche', title: 'Quiche' }),
  recipe({ id: 'salade', title: 'Salade' }),
];

const planned = (overrides: Partial<WeekRecipe> = {}): WeekRecipe => ({
  recipeId: 'cake',
  servings: 2,
  slot: null,
  ...overrides,
});

const plan = (week: WeekRecipe[]) => new WeekPlan({ week, recipes: RECIPES }, TODAY);

const titles = (list: { recipe: { title: string } }[]) => list.map(({ recipe: { title } }) => title);

describe('WeekPlan', () => {
  it('couvre sept jours à partir d’aujourd’hui, d’une année à l’autre', () => {
    expect(plan([]).days.map(({ day }) => day)).toEqual([
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
      '2027-01-04',
    ]);
  });

  it('range chaque recette à son repas, plusieurs par repas si besoin', () => {
    const slot = { day: '2027-01-01', meal: 'diner' } as const;
    const { days, unplaced } = plan([planned({ recipeId: 'quiche', slot }), planned({ servings: 4, slot })]);
    const meals = days.find(({ day }) => day === slot.day)?.meals ?? [];
    expect(meals.map(({ meal, planned: list }) => [meal, titles(list)])).toEqual([
      ['dejeuner', []],
      ['diner', ['Cake', 'Quiche']],
    ]);
    expect(meals[1]?.planned[0]?.servings).toBe(4);
    expect(unplaced).toEqual([]);
  });

  it('remet à placer une recette dont le jour est passé', () => {
    const { unplaced } = plan([
      planned({ recipeId: 'salade' }),
      planned({ slot: { day: '2026-12-28', meal: 'diner' } }),
    ]);
    expect(titles(unplaced)).toEqual(['Cake', 'Salade']);
  });

  it('ignore une recette qui n’existe plus', () => {
    const { empty, unplaced } = plan([planned({ recipeId: 'disparue' })]);
    expect(unplaced).toEqual([]);
    expect(empty).toBe(true);
    expect(plan([planned()]).empty).toBe(false);
  });
});
