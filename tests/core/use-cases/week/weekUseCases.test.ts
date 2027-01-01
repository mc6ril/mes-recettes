import { setup } from '@tests/support/kitchen';
import type { WeekRecipe } from '@/core/domain/week/interface';

describe('semaine', () => {
  const TOMORROW = { day: '2026-12-24', meal: 'diner' } as const;
  const YESTERDAY = { day: '2026-12-22', meal: 'diner' } as const;
  const LAST_WEEK = { day: '2026-12-20', meal: 'diner' } as const;

  const opened = (entries: WeekRecipe[]) => {
    const kitchen = setup();
    kitchen.week.watches[0]?.emit(entries);
    return kitchen;
  };

  it('retient une recette ajoutée aux courses, avec ses portions', () => {
    const { shoppingUseCases, week } = opened([]);
    shoppingUseCases.select('cake', null);
    shoppingUseCases.select('cake', 8);
    expect(week.calls).toEqual([
      ['keep', 'foyer', 'cake', 6],
      ['keep', 'foyer', 'cake', 8],
    ]);
  });

  it('remise aux courses, la recette reprend ses portions de la semaine', () => {
    const { shoppingUseCases, shopping } = opened([{ recipeId: 'cake', servings: 3, slot: null }]);
    shoppingUseCases.select('cake', null);
    expect(shopping.calls).toEqual([['select', 'foyer', { recipeId: 'cake', servings: 3 }]]);
  });

  it('terminer les courses ne touche pas à la semaine', () => {
    const { shoppingUseCases, week } = opened([{ recipeId: 'cake', servings: 6, slot: null }]);
    shoppingUseCases.finish([]);
    expect(week.calls).toEqual([]);
  });

  it.each([
    ['à placer', null, [['remove', 'foyer', 'cake']]],
    ['d’une semaine terminée', LAST_WEEK, [['remove', 'foyer', 'cake']]],
    ['de cette semaine, au jour passé', YESTERDAY, []],
    ['déjà placée', TOMORROW, []],
  ])('retirée des courses, une recette %s', (_, slot, calls) => {
    const { shoppingUseCases, week } = opened([{ recipeId: 'cake', servings: 6, slot }]);
    shoppingUseCases.unselect('cake');
    expect(week.calls).toEqual(calls);
  });

  it('déplace une recette en gardant ses portions', () => {
    const { weekUseCases, week } = opened([{ recipeId: 'cake', servings: 3, slot: null }]);
    weekUseCases.place('cake', TOMORROW);
    weekUseCases.place('cake', null);
    expect(week.calls).toEqual([
      ['place', 'foyer', { recipeId: 'cake', servings: 3, slot: TOMORROW }],
      ['place', 'foyer', { recipeId: 'cake', servings: 3, slot: null }],
    ]);
  });

  it('retirée de la semaine, une recette quitte aussi les courses, sans être notée comme faite', () => {
    const { weekUseCases, week, shopping, recipes } = opened([
      { recipeId: 'cake', servings: 6, slot: TOMORROW },
    ]);
    weekUseCases.withdraw('cake');
    expect(week.calls).toEqual([['remove', 'foyer', 'cake']]);
    expect(shopping.calls).toEqual([['unselect', 'foyer', 'cake']]);
    expect(recipes.calls).toEqual([]);
  });

  it('retirée de la semaine, une recette hors des courses n’y change rien', () => {
    const { weekUseCases, week, shopping } = opened([{ recipeId: 'libre', servings: 1, slot: null }]);
    weekUseCases.withdraw('libre');
    expect(week.calls).toEqual([['remove', 'foyer', 'libre']]);
    expect(shopping.calls).toEqual([]);
  });

  it('une recette faite est datée du jour et quitte la semaine', () => {
    const {
      recipe: useCases,
      recipes,
      week,
      shopping,
    } = opened([{ recipeId: 'cake', servings: 6, slot: TOMORROW }]);
    useCases.markCooked('cake');
    expect(recipes.calls).toEqual([['addCooked', 'foyer', 'cake', '2026-12-23']]);
    expect(week.calls).toEqual([['remove', 'foyer', 'cake']]);
    expect(shopping.calls).toEqual([]);
  });

  it('une recette hors de la semaine n’y provoque aucune écriture', () => {
    const { recipe: useCases, week } = opened([]);
    useCases.markCooked('cake');
    expect(week.calls).toEqual([]);
  });

  it('une recette supprimée quitte la semaine', () => {
    const { recipe: useCases, week } = opened([{ recipeId: 'cake', servings: 6, slot: TOMORROW }]);
    useCases.remove('cake');
    expect(week.calls).toEqual([['remove', 'foyer', 'cake']]);
  });

  it('refuse de placer tant que le foyer n’est pas chargé', () => {
    expect(setup(false).weekUseCases.place('cake', TOMORROW)).toEqual({
      ok: false,
      error: { code: 'household-not-ready' },
    });
  });
});
