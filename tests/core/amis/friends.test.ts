import { FriendUseCases } from '@/core/amis/FriendUseCases';
import type { Friend, FriendInvitation } from '@/core/amis/interface';
import type { Recipe } from '@/core/recettes/model';
import { KitchenStore } from '@/core/store/KitchenStore';
import {
  fakeBase,
  fakeFriends,
  fakeHouseholds,
  fakeRecipes,
  fakeShopping,
  household,
  sources,
} from '../../support/fakes';
import { friend, recipe } from '../../support/fixtures';

const NOW = new Date(2026, 11, 23, 12);
const cake = recipe({ id: 'cake', title: 'Cake' });

const setup = (own: Recipe[] = [cake]) => {
  const households = fakeHouseholds();
  const recipes = fakeRecipes();
  const shopping = fakeShopping();
  const friends = fakeFriends();
  const store = new KitchenStore({
    households: households.gateway,
    recipes: recipes.repository,
    shopping: shopping.repository,
    base: fakeBase().repository,
    friends: friends.gateway,
  });
  const useCases = new FriendUseCases({
    store,
    friends: friends.gateway,
    newToken: () => 'jeton',
    now: () => NOW,
  });
  useCases.follow();
  store.open('jean');
  households.watches[0]?.emit(household());
  const emitRecipes = (next: Recipe[]) => recipes.watches[0]?.emit(sources(next));
  const emitFriends = (next: Friend[]) => friends.watches[0]?.emit(next);
  const ready = () => {
    emitRecipes(own);
    shopping.watches[0]?.emit({ selection: [], extras: [], checks: [] });
  };
  return { store, friends, useCases, emitRecipes, emitFriends, ready };
};

const many = Array.from({ length: 20 }, (_, index) => friend({ id: `f${index}` }));

describe('devenir amis', () => {
  const invitation: FriendInvitation = {
    token: 'jeton',
    householdId: 'voisins',
    householdName: 'Les voisins',
    expiresAt: '2026-12-30T00:00:00.000Z',
    usedBy: null,
  };

  it('invite pour sept jours, sans nommer personne', async () => {
    const { useCases, friends, ready } = setup();
    ready();
    expect(await useCases.invite()).toEqual({ ok: true, value: 'jeton' });
    expect(friends.calls).toEqual([
      [
        'createInvitation',
        {
          token: 'jeton',
          householdId: 'foyer',
          householdName: 'Chez nous',
          expiresAt: new Date(2026, 11, 30, 12).toISOString(),
        },
      ],
    ]);
  });

  it.each([
    [null, [], 'invitation-not-found'],
    [{ ...invitation, expiresAt: '2026-12-01T00:00:00.000Z' }, [], 'invitation-expired'],
    [{ ...invitation, usedBy: 'autre' }, [], 'invitation-used'],
    [{ ...invitation, householdId: 'foyer' }, [], 'friend-own-household'],
    [invitation, [friend()], 'friend-already'],
    [invitation, many, 'friends-full'],
  ])('refuse un lien inutilisable', async (stored, known, code) => {
    const { useCases, friends, ready, emitFriends } = setup();
    ready();
    emitFriends(known);
    if (stored) {
      friends.invitations.set('jeton', stored);
    }
    expect(await useCases.open('jeton')).toMatchObject({ error: { code } });
    expect(await useCases.accept('jeton')).toMatchObject({ error: { code } });
    expect(friends.calls).toEqual([]);
  });

  it('n’invite pas au-delà de vingt amis', async () => {
    const { useCases, ready, emitFriends } = setup();
    ready();
    emitFriends(many);
    expect(await useCases.invite()).toMatchObject({ error: { code: 'friends-full' } });
  });

  it('accepte en apportant ses recettes, une fois celles-ci chargées', async () => {
    const { useCases, friends, ready } = setup();
    friends.invitations.set('jeton', invitation);
    expect(await useCases.accept('jeton')).toMatchObject({ error: { code: 'household-not-ready' } });
    ready();
    expect((await useCases.accept('jeton')).ok).toBe(true);
    expect(friends.calls).toEqual([
      [
        'accept',
        invitation,
        { id: 'foyer', name: 'Chez nous', contents: new Map([['cake', expect.stringContaining('Cake')]]) },
      ],
    ]);
  });

  it('met fin à l’amitié', async () => {
    const { useCases, friends, ready } = setup();
    ready();
    await useCases.end('voisins');
    expect(friends.calls).toEqual([['end', 'foyer', 'voisins']]);
  });
});

describe('répondre au foyer qui vient d’accepter', () => {
  const waiting = friend({ awaiting: true });

  it('attend nos recettes, puis les envoie une seule fois', () => {
    const { friends, ready, emitFriends } = setup();
    emitFriends([waiting]);
    expect(friends.calls).toEqual([]);
    ready();
    emitFriends([friend()]);
    emitFriends([waiting]);
    expect(friends.calls).toMatchObject([['answer', 'voisins', { id: 'foyer', name: 'Chez nous' }]]);
  });

  it('complète l’envoi quand arrive la recette qu’un autre membre avait ajoutée', () => {
    const { friends, ready, emitFriends, emitRecipes } = setup();
    ready();
    emitFriends([waiting]);
    emitRecipes([cake, recipe({ id: 'tarte' })]);
    expect(friends.calls.slice(1)).toEqual([
      ['send', 'voisins', 'foyer', new Map([['tarte', expect.any(String)]])],
    ]);
  });

  it('répond de nouveau si l’amitié a été refaite', () => {
    const { friends, ready, emitFriends } = setup();
    ready();
    emitFriends([waiting]);
    emitFriends([]);
    emitFriends([{ ...waiting, invitation: 'nouveau-lien' }]);
    expect(friends.calls.map(([name]) => name)).toEqual(['answer', 'answer']);
  });
});

describe('envoyer une modification', () => {
  const tarte = recipe({ id: 'tarte' });

  it('n’envoie que la recette changée, à chaque ami', () => {
    const { store, useCases, friends, ready, emitFriends } = setup();
    ready();
    emitFriends([friend(), friend({ id: 'cousins', invitation: 'autre' })]);
    expect(useCases.share(store.getSnapshot(), { saved: [tarte] })).toBe(0);
    const changes = new Map([['tarte', expect.any(String)]]);
    expect(friends.calls).toEqual([
      ['send', 'voisins', 'foyer', changes],
      ['send', 'cousins', 'foyer', changes],
    ]);
  });

  it('retire une recette supprimée, devenue privée ou entrée dans la base', () => {
    const { store, useCases, friends, ready, emitFriends } = setup();
    ready();
    emitFriends([friend()]);
    const before = store.getSnapshot();
    useCases.share(before, { removedIds: ['cake'] });
    useCases.share(before, { saved: [{ ...cake, keepPrivate: true }] });
    useCases.share(before, { base: [cake] });
    const withdrawn = ['send', 'voisins', 'foyer', new Map([['cake', null]])];
    expect(friends.calls).toEqual([withdrawn, withdrawn, withdrawn]);
  });

  it('n’envoie rien si le contenu partagé n’a pas changé', () => {
    const { store, useCases, friends, ready, emitFriends } = setup();
    ready();
    emitFriends([friend()]);
    useCases.share(store.getSnapshot(), {
      saved: [{ ...cake, freeNote: 'Bien', adaptedSteps: ['Autrement.'] }],
    });
    expect(friends.calls).toEqual([]);
  });

  it('compte les recettes qui n’ont pas trouvé place', () => {
    const { store, useCases, friends, ready, emitFriends } = setup();
    ready();
    emitFriends([friend()]);
    const huge = recipe({ id: 'enorme', steps: ['x'.repeat(1_000_000)] });
    expect(useCases.share(store.getSnapshot(), { saved: [huge, tarte] })).toBe(1);
    expect(friends.calls).toEqual([['send', 'voisins', 'foyer', new Map([['tarte', expect.any(String)]])]]);
  });
});
