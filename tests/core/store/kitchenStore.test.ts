import {
  fakeBase,
  fakeFriends,
  fakeHouseholds,
  fakePublicRecipes,
  fakeRecipes,
  fakeShopping,
  fakeWeek,
  household,
  sources,
} from '@tests/support/fakes';
import { friend, recipe } from '@tests/support/fixtures';
import { KitchenStore } from '@/core/store/KitchenStore';

const EMPTY = { selection: [], extras: [], checks: [] };

const setup = (admin = false) => {
  const households = fakeHouseholds();
  const recipes = fakeRecipes();
  const shopping = fakeShopping();
  const week = fakeWeek();
  const friends = fakeFriends();
  const store = new KitchenStore({
    households: households.gateway,
    recipes: recipes.repository,
    shopping: shopping.repository,
    week: week.repository,
    base: fakeBase(admin).repository,
    friends: friends.gateway,
    links: fakePublicRecipes().gateway,
  });
  return { households, recipes, shopping, week, friends, store };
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

  const opened = () => {
    const kitchen = setup();
    kitchen.store.open('jean');
    kitchen.households.watches[0]?.emit(household());
    return kitchen;
  };

  it('s’ouvre sans attendre les amis, puis ajoute leurs recettes', () => {
    const { recipes, shopping, friends, store } = opened();
    expect(friends.watches[0]?.householdId).toBe('foyer');
    recipes.watches[0]?.emit(sources([recipe()]));
    shopping.watches[0]?.emit(EMPTY);
    expect(store.getSnapshot()).toMatchObject({ status: 'ready', recipes: [{ id: 'recette' }] });
    friends.watches[0]?.emit([friend({ recipes: [recipe({ id: 'ami' })] })]);
    expect(store.getSnapshot()).toMatchObject({
      status: 'ready',
      recipes: [{ id: 'recette' }, { id: 'ami' }],
      friends: [{ id: 'voisins' }],
    });
  });

  it('des amis arrivés les premiers ne rendent pas le foyer prêt', () => {
    const { recipes, shopping, friends, store } = opened();
    friends.watches[0]?.emit([friend({ recipes: [recipe({ id: 'ami' })] })]);
    expect(store.getSnapshot()).toMatchObject({ status: 'loading', recipes: [] });
    recipes.watches[0]?.emit(sources([]));
    shopping.watches[0]?.emit(EMPTY);
    expect(store.getSnapshot()).toMatchObject({ status: 'ready', recipes: [{ id: 'ami' }] });
  });

  it('l’échec des amis laisse nos recettes affichées', () => {
    const { recipes, shopping, friends, store } = opened();
    recipes.watches[0]?.emit(sources([recipe()]));
    shopping.watches[0]?.emit(EMPTY);
    friends.watches[0]?.fail({ code: 'sync-quota-exceeded' });
    expect(store.getSnapshot()).toMatchObject({
      status: 'ready',
      error: null,
      friendsError: { code: 'sync-quota-exceeded' },
      recipes: [{ id: 'recette' }],
    });
  });

  it('la semaine arrive après l’ouverture, sans la retarder', () => {
    const { recipes, shopping, week, store } = opened();
    recipes.watches[0]?.emit(sources([recipe()]));
    shopping.watches[0]?.emit(EMPTY);
    expect(store.getSnapshot()).toMatchObject({ status: 'ready', week: null });
    week.watches[0]?.emit([{ recipeId: 'recette', servings: 2, slot: null }]);
    expect(store.getSnapshot()).toMatchObject({ status: 'ready', week: [{ recipeId: 'recette' }] });
  });

  it('l’échec de la semaine laisse les recettes affichées', () => {
    const { recipes, shopping, week, store } = opened();
    recipes.watches[0]?.emit(sources([recipe()]));
    shopping.watches[0]?.emit(EMPTY);
    week.watches[0]?.fail({ code: 'sync-permission-denied' });
    expect(store.getSnapshot()).toMatchObject({
      status: 'ready',
      error: null,
      weekError: { code: 'sync-permission-denied' },
    });
  });

  it('oublie les amis en changeant de foyer', () => {
    const { households, recipes, shopping, friends, store } = opened();
    friends.watches[0]?.emit([friend({ recipes: [recipe({ id: 'ami' })] })]);
    households.watches[0]?.emit(household({ id: 'autre' }));
    expect(friends.watches[0]?.closed).toBe(true);
    recipes.watches[1]?.emit(sources([]));
    shopping.watches[1]?.emit(EMPTY);
    expect(store.getSnapshot()).toMatchObject({ status: 'ready', recipes: [], friends: [] });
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
