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
import { friend, recipe } from '@tests/support/fixtures';
import { FriendRequests } from '@/core/domain/friends/FriendRequests';
import type { Friend, FriendInvitation, SentRequest } from '@/core/domain/friends/interface';
import type { Recipe } from '@/core/domain/recipe/model';
import { KitchenStore } from '@/core/store/KitchenStore';
import { FriendUseCases } from '@/core/use-cases/friends/FriendUseCases';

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
    week: fakeWeek().repository,
    base: fakeBase().repository,
    friends: friends.gateway,
    links: fakePublicRecipes().gateway,
  });
  const useCases = new FriendUseCases({
    store,
    friends: friends.gateway,
    newToken: () => 'jeton',
    now: () => NOW,
    currentUser: () => user(),
  });
  useCases.follow();
  store.open('jean', 'Jean.D@exemple.fr');
  households.watches[0]?.emit(household());
  const emitRecipes = (next: Recipe[]) => recipes.watches[0]?.emit(sources(next));
  const emitFriends = (next: Friend[]) => friends.watches[0]?.emit(next);
  const ready = () => {
    emitRecipes(own);
    shopping.watches[0]?.emit({ selection: [], extras: [], checks: [] });
  };
  const emitReceived = (next: FriendInvitation[]) => friends.received[0]?.emit(next);
  const emitSent = (next: SentRequest[]) => friends.sent[0]?.emit(next);
  return { store, friends, useCases, emitRecipes, emitFriends, emitReceived, emitSent, ready };
};

const many = Array.from({ length: 20 }, (_, index) => friend({ id: `f${index}` }));

const invitation: FriendInvitation = {
  token: 'jeton',
  householdId: 'voisins',
  householdName: 'Les voisins',
  email: null,
  expiresAt: '2026-12-30T00:00:00.000Z',
  usedBy: null,
};

describe('devenir amis', () => {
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
          email: null,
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

describe('inviter par e-mail', () => {
  const pending: SentRequest = {
    token: 'ancien',
    email: 'paul@exemple.fr',
    expiresAt: '2026-12-30T00:00:00.000Z',
  };
  const expired: SentRequest = { ...pending, expiresAt: '2026-12-20T00:00:00.000Z' };

  it('adresse la demande à l’e-mail normalisé et le renvoie', async () => {
    const { useCases, friends, ready } = setup();
    ready();
    expect(await useCases.request(' Paul@Exemple.fr ')).toEqual({ ok: true, value: 'paul@exemple.fr' });
    expect(friends.calls).toEqual([
      [
        'createInvitation',
        {
          token: 'jeton',
          householdId: 'foyer',
          householdName: 'Chez nous',
          email: 'paul@exemple.fr',
          expiresAt: new Date(2026, 11, 30, 12).toISOString(),
        },
      ],
    ]);
  });

  it.each([
    ['paul', [], [], 'auth-email-invalid'],
    ['JEAN.D@exemple.fr', [], [], 'friend-own-email'],
    ['paul@exemple.fr', [], [pending], 'friend-already-asked'],
    ['paul@exemple.fr', many, [], 'friends-full'],
  ])('refuse une demande inutile', async (email, known, sent, code) => {
    const { useCases, friends, ready, emitFriends, emitSent } = setup();
    ready();
    emitFriends(known);
    emitSent(sent);
    expect(await useCases.request(email)).toMatchObject({ error: { code } });
    expect(friends.calls).toEqual([]);
  });

  it('attend le foyer', async () => {
    const { store, useCases } = setup();
    store.close();
    expect(await useCases.request('paul@exemple.fr')).toMatchObject({
      error: { code: 'household-not-ready' },
    });
  });

  it('remplace une demande expirée', async () => {
    const { useCases, friends, ready, emitSent } = setup();
    ready();
    emitSent([expired]);
    expect((await useCases.request('paul@exemple.fr')).ok).toBe(true);
    expect(friends.calls).toMatchObject([
      ['withdraw', 'foyer', 'ancien'],
      ['createInvitation', { token: 'jeton' }],
    ]);
  });

  it('annule une demande envoyée, refuse une demande reçue', async () => {
    const { useCases, friends, ready, emitReceived } = setup();
    ready();
    emitReceived([invitation]);
    await useCases.cancel('ancien');
    await useCases.decline('jeton');
    expect(await useCases.decline('inconnu')).toMatchObject({ error: { code: 'invitation-not-found' } });
    expect(friends.calls).toEqual([
      ['withdraw', 'foyer', 'ancien'],
      ['withdraw', 'voisins', 'jeton'],
    ]);
  });

  it('écoute les demandes de cette adresse et de ce foyer, puis arrête', () => {
    const { store, friends } = setup();
    expect(friends.received[0]?.householdId).toBe('jean.d@exemple.fr');
    expect(friends.sent[0]?.householdId).toBe('foyer');
    store.close();
    expect([friends.received[0]?.closed, friends.sent[0]?.closed]).toEqual([true, true]);
  });

  it('ne montre que les demandes auxquelles on peut répondre', () => {
    const shown = new FriendRequests(
      {
        householdId: 'foyer',
        friends: [friend({ id: 'cousins' })],
        received: [
          invitation,
          { ...invitation, token: 'a', householdId: 'foyer' },
          { ...invitation, token: 'b', householdId: 'cousins' },
          { ...invitation, token: 'c', expiresAt: expired.expiresAt },
        ],
        sent: [pending, { ...expired, token: 'vieux' }],
      },
      NOW,
    );
    expect(shown.received).toEqual([invitation]);
    expect(shown.sent).toEqual([
      { token: 'ancien', email: 'paul@exemple.fr', expired: false },
      { token: 'vieux', email: 'paul@exemple.fr', expired: true },
    ]);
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
