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
  user,
} from '@tests/support/fakes';
import { friend, line, recipe } from '@tests/support/fixtures';
import type { AuthUser } from '@/core/domain/auth/model';
import type { Recipe } from '@/core/domain/recipe/model';
import { KitchenStore } from '@/core/store/KitchenStore';
import { SharingUseCases } from '@/core/use-cases/sharing/SharingUseCases';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

const NOW = new Date(2026, 11, 27, 12);
const LINK = { recipeId: 'cake', token: 'ancien' };
const cake = recipe({ id: 'cake', title: 'Cake' });

type Options = { own?: Recipe[]; base?: Recipe[]; links?: (typeof LINK)[]; ready?: boolean };

const setup = ({ own = [cake], base = [], links = [], ready = true }: Options = {}) => {
  const households = fakeHouseholds();
  const recipes = fakeRecipes();
  const shopping = fakeShopping();
  const friends = fakeFriends();
  const shared = fakePublicRecipes();
  const store = new KitchenStore({
    households: households.gateway,
    recipes: recipes.repository,
    shopping: shopping.repository,
    week: fakeWeek().repository,
    base: fakeBase().repository,
    friends: friends.gateway,
    links: shared.gateway,
  });
  const currentUser = (): AuthUser => user();
  const sharing = new SharingUseCases({
    language: kitchenLanguage,
    store,
    links: shared.gateway,
    recipes: recipes.repository,
    newToken: () => 'jeton',
    now: () => NOW,
    currentUser,
  });
  store.open('jean');
  if (ready) {
    households.watches[0]?.emit(household());
    recipes.watches[0]?.emit(sources(own, { base }));
    shopping.watches[0]?.emit({ selection: [], extras: [], checks: [] });
    shared.watches[0]?.emit(links);
  }
  return { sharing, shared, recipes, friends };
};

describe('partager une recette par lien', () => {
  it('publie une copie sans rien de personnel', async () => {
    const personal = recipe({
      ...cake,
      notes: ['Servir tiède'],
      freeNote: 'Pour Jean D.',
      cookedOn: ['2026-12-01'],
      history: [{ at: NOW.toISOString(), by: 'Jean', changes: [{ kind: 'created' }] }],
      ingredients: [line({ variant: { kind: 'remove' } })],
    });
    const { sharing, shared } = setup({ own: [personal] });
    expect(await sharing.share('cake')).toEqual({ ok: true, value: 'jeton' });
    expect(shared.calls).toEqual([
      ['publish', { token: 'jeton', householdId: 'foyer', recipe: cake }, { renewed: false }],
    ]);
  });

  it('garde le même lien et envoie la version actuelle quand on repartage', async () => {
    const { sharing, shared } = setup({ links: [LINK] });
    expect(await sharing.share('cake')).toEqual({ ok: true, value: 'ancien' });
    expect(shared.calls).toEqual([
      ['publish', { token: 'ancien', householdId: 'foyer', recipe: cake }, { renewed: true }],
    ]);
  });

  it.each([
    ['gardée pour le foyer', { own: [recipe({ ...cake, keepPrivate: true })] }],
    ['copiée d’un autre foyer', { own: [recipe({ ...cake, copiedFrom: 'voisins' })] }],
    ['du carnet commun', { own: [], base: [cake] }],
    ['inconnue', { own: [] }],
  ])('refuse une recette %s', async (_case, options) => {
    const { sharing, shared } = setup(options);
    expect(await sharing.share('cake')).toMatchObject({ error: { code: 'recipe-not-shareable' } });
    expect(shared.calls).toEqual([]);
  });

  it('coupe le lien', async () => {
    const { sharing, shared } = setup({ links: [LINK] });
    expect((await sharing.stop('cake')).ok).toBe(true);
    expect(shared.calls).toEqual([['withdraw', 'foyer', LINK]]);
  });

  it('coupe le lien d’une recette supprimée, sans attendre le réseau', () => {
    const { sharing, shared } = setup({ links: [LINK] });
    expect(sharing.forget(['cake', 'tarte']).ok).toBe(true);
    expect(shared.calls).toEqual([['drop', 'foyer', LINK]]);
  });
});

describe('recevoir une recette par lien', () => {
  const received = {
    token: 'recu',
    householdId: 'ailleurs',
    recipe: recipe({ id: 'tarte', title: 'Tarte' }),
  };

  it('se lit sans foyer', async () => {
    const { sharing, shared } = setup({ ready: false });
    shared.published.set('recu', received);
    expect(await sharing.open('recu')).toEqual({ ok: true, value: received });
  });

  it('prévient quand le lien ne marche plus', async () => {
    const { sharing } = setup();
    expect(await sharing.open('recu')).toMatchObject({ error: { code: 'shared-recipe-not-found' } });
    expect(await sharing.add('recu')).toMatchObject({ error: { code: 'shared-recipe-not-found' } });
  });

  it('s’ajoute au carnet comme une copie, qui ne se repartage pas', async () => {
    const { sharing, shared, recipes } = setup();
    shared.published.set('recu', received);
    expect(await sharing.add('recu')).toEqual({ ok: true, value: 'tarte' });
    expect(recipes.calls).toMatchObject([
      ['save', 'foyer', { id: 'tarte', copiedFrom: 'ailleurs', history: [{ by: 'Jean' }] }],
    ]);
  });

  it('ne remplace pas une recette déjà dans le carnet', async () => {
    const { sharing, shared, recipes, friends } = setup();
    friends.watches[0]?.emit([friend({ recipes: [received.recipe] })]);
    shared.published.set('recu', received);
    shared.published.set('mien', { ...received, recipe: recipe({ id: 'cake', title: 'Autre' }) });
    expect(await sharing.add('recu')).toEqual({ ok: true, value: 'tarte' });
    expect(await sharing.add('mien')).toEqual({ ok: true, value: 'cake' });
    expect(recipes.calls).toEqual([]);
  });

  it('exige un foyer pour s’ajouter', async () => {
    const { sharing, shared } = setup({ ready: false });
    shared.published.set('recu', received);
    expect(await sharing.add('recu')).toMatchObject({ error: { code: 'household-not-ready' } });
  });
});
