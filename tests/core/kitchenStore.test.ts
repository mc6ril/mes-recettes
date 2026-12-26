import { KitchenStore } from '@/core/store/KitchenStore';
import { fakeBase, fakeHouseholds, fakeRecipes, fakeShopping, household, sources } from '../support/fakes';
import { recipe } from '../support/fixtures';

const EMPTY = { selection: [], extras: [], checks: [] };

const setup = (admin = false) => {
  const households = fakeHouseholds();
  const recipes = fakeRecipes();
  const shopping = fakeShopping();
  const store = new KitchenStore({
    households: households.gateway,
    recipes: recipes.repository,
    shopping: shopping.repository,
    base: fakeBase(admin).repository,
  });
  return { households, recipes, shopping, store };
};

describe('KitchenStore', () => {
  it('ouvre le foyer puis ses données', () => {
    const { households, recipes, shopping, store } = setup();
    store.open('jean');
    expect(store.getSnapshot().status).toBe('loading');
    households.watches[0]?.emit(household());
    recipes.watches[0]?.emit(sources([recipe()]));
    expect(store.getSnapshot().status).toBe('loading');
    shopping.watches[0]?.emit(EMPTY);
    expect(store.getSnapshot()).toMatchObject({
      status: 'ready',
      household: { id: 'foyer' },
      recipes: [{ id: 'recette' }],
    });
  });

  it('assemble la base, les recettes du foyer et ses notes', () => {
    const { households, recipes, shopping, store } = setup();
    store.open('jean');
    households.watches[0]?.emit(household());
    shopping.watches[0]?.emit(EMPTY);
    const base = [recipe({ id: 'a' }), recipe({ id: 'b' }), recipe({ id: 'c' })];
    const own = [recipe({ id: 'b', title: 'Maison' })];
    recipes.watches[0]?.emit(
      sources(own, { base, removedIds: ['c'], notebooks: new Map([['a', { freeNote: 'Bien' }]]) }),
    );
    expect(store.getSnapshot()).toMatchObject({
      recipes: [
        { id: 'a', freeNote: 'Bien' },
        { id: 'b', title: 'Maison' },
      ],
      base,
      ownIds: ['b'],
      hiddenIds: ['c'],
    });
  });

  it('propose de créer un foyer quand il n’y en a pas', () => {
    const { households, store } = setup();
    store.open('jean');
    households.watches[0]?.emit(null);
    expect(store.getSnapshot().status).toBe('no-household');
  });

  it('reconnaît l’administrateur de la base, et l’oublie à la déconnexion', async () => {
    const { households, store } = setup(true);
    store.open('jean');
    expect(store.getSnapshot().admin).toBeNull();
    await Promise.resolve();
    households.watches[0]?.emit(household());
    expect(store.getSnapshot().admin).toBe(true);
    store.close();
    expect(store.getSnapshot().admin).toBeNull();
  });

  it('n’ouvre pas deux fois les données du même foyer', () => {
    const { households, recipes, store } = setup();
    store.open('jean');
    households.watches[0]?.emit(household());
    households.watches[0]?.emit(household({ name: 'Autre nom' }));
    expect(recipes.watches).toHaveLength(1);
    expect(store.getSnapshot().household?.name).toBe('Autre nom');
  });

  it('change de données en rejoignant un autre foyer', () => {
    const { households, recipes, shopping, store } = setup();
    store.open('jean');
    households.watches[0]?.emit(household());
    households.watches[0]?.emit(household({ id: 'autre' }));
    expect(recipes.watches.map(({ householdId, closed }) => [householdId, closed])).toEqual([
      ['foyer', true],
      ['autre', false],
    ]);
    expect(shopping.watches[0]?.closed).toBe(true);
    expect(store.getSnapshot()).toMatchObject({ status: 'loading', recipes: [] });
  });

  it('ferme tout à la déconnexion', () => {
    const { households, recipes, store } = setup();
    store.open('jean');
    households.watches[0]?.emit(household());
    store.close();
    expect(households.watches[0]?.closed).toBe(true);
    expect(recipes.watches[0]?.closed).toBe(true);
    expect(store.getSnapshot()).toMatchObject({ status: 'loading', household: null });
  });

  it('expose l’erreur d’ouverture', () => {
    const { households, store } = setup();
    store.open('jean');
    households.watches[0]?.fail({ code: 'sync-permission-denied' });
    expect(store.getSnapshot()).toMatchObject({ status: 'error', error: { code: 'sync-permission-denied' } });
  });
});
