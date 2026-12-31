import { recipe } from '@tests/support/fixtures';
import type { WeekRecipe, WeekShown } from '@/core/domain/week/interface';
import { WeekPlan } from '@/core/domain/week/WeekPlan';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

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

const plan = (week: WeekRecipe[], shown: WeekShown = 'current') =>
  new WeekPlan({ week, recipes: RECIPES, compare: kitchenLanguage.compare }, { today: TODAY, shown });

const titles = (list: { recipe: { title: string } }[]) => list.map(({ recipe: { title } }) => title);

describe('WeekPlan', () => {
  it('va du lundi au dimanche, même si la semaine est entamée', () => {
    expect(plan([]).days.map(({ day }) => day)).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]);
  });

  it.each([
    ['lundi', '2026-12-28'],
    ['dimanche', '2027-01-03'],
  ])('garde la même semaine le %s', (_, today) => {
    const days = new WeekPlan(
      { week: [], recipes: RECIPES, compare: kitchenLanguage.compare },
      { today, shown: 'current' },
    ).days;
    expect([days[0]?.day, days[6]?.day]).toEqual(['2026-12-28', '2027-01-03']);
  });

  it('montre la semaine suivante, sans jour passé', () => {
    const { days } = plan([], 'next');
    expect([days[0]?.day, days[6]?.day]).toEqual(['2027-01-04', '2027-01-10']);
    expect(days.some(({ past }) => past)).toBe(false);
  });

  it('signale les jours passés, aujourd’hui exclu', () => {
    expect(
      plan([])
        .days.filter(({ past }) => past)
        .map(({ day }) => day),
    ).toEqual(['2026-12-28']);
  });

  it('range chaque recette à son repas, plusieurs par repas si besoin', () => {
    const slot = { day: '2027-01-01', meal: 'diner' } as const;
    const { days, unplaced } = plan([planned({ recipeId: 'quiche', slot }), planned({ servings: 4, slot })]);
    const meals = days.find(({ day }) => day === slot.day)?.meals ?? [];
    expect(meals.map(({ meal, planned: list }) => [meal, titles(list)])).toEqual([
      ['dejeuner', []],
      ['gouter', []],
      ['diner', ['Cake', 'Quiche']],
    ]);
    expect(meals[2]?.planned[0]?.servings).toBe(4);
    expect(unplaced).toEqual([]);
  });

  it('garde à son jour une recette de la semaine, même passé', () => {
    const { days, unplaced } = plan([planned({ slot: { day: '2026-12-28', meal: 'diner' } })]);
    expect(titles(days[0]?.meals.flatMap(({ planned: list }) => list) ?? [])).toEqual(['Cake']);
    expect(unplaced).toEqual([]);
  });

  it('remet à placer une recette dont la semaine est terminée', () => {
    const { unplaced } = plan([
      planned({ recipeId: 'salade' }),
      planned({ slot: { day: '2026-12-27', meal: 'diner' } }),
    ]);
    expect(titles(unplaced)).toEqual(['Cake', 'Salade']);
  });

  it('partage « à placer » entre les deux semaines', () => {
    const week = [
      planned({ recipeId: 'salade' }),
      planned({ slot: { day: '2026-12-30', meal: 'diner' } }),
      planned({ recipeId: 'quiche', slot: { day: '2027-01-06', meal: 'gouter' } }),
    ];
    expect(titles(plan(week).unplaced)).toEqual(['Salade']);
    expect(titles(plan(week, 'next').unplaced)).toEqual(['Salade']);
  });

  it('ignore une recette qui n’existe plus', () => {
    const { empty, unplaced } = plan([planned({ recipeId: 'disparue' })]);
    expect(unplaced).toEqual([]);
    expect(empty).toBe(true);
    expect(plan([planned()]).empty).toBe(false);
  });
});
