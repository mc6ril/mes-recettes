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
import { friend, ingredient, recipe, row } from '@tests/support/fixtures';
import type { Recipe } from '@/core/domain/recipe/model';
import { emptyForm } from '@/core/domain/recipe-form/model';
import { toForm } from '@/core/domain/recipe-form/toForm';
import { exportRecipes } from '@/core/domain/recipe-transfer/exportRecipes';
import type { WeekRecipe } from '@/core/domain/week/interface';
import { KitchenStore } from '@/core/store/KitchenStore';
import { createBaseUseCases } from '@/core/use-cases/baseUseCases';
import { FriendUseCases } from '@/core/use-cases/FriendUseCases';
import { createHouseholdUseCases } from '@/core/use-cases/householdUseCases';
import { PublicSharing } from '@/core/use-cases/PublicSharing';
import { createRecipeUseCases } from '@/core/use-cases/recipeUseCases';
import { createShoppingUseCases } from '@/core/use-cases/shoppingUseCases';
import { WeekUseCases } from '@/core/use-cases/WeekUseCases';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

const NOW = new Date(2026, 11, 23, 12);

const formOf = (saved: Recipe) => toForm(saved, kitchenLanguage.reader);

const setup = (ready = true, base: Recipe[] = [], ownIds = ['cake', 'libre'], freeNote = '') => {
  const households = fakeHouseholds();
  const recipes = fakeRecipes();
  const shopping = fakeShopping();
  const week = fakeWeek();
  const shared = fakeBase();
  const friends = fakeFriends();
  const publicRecipes = fakePublicRecipes();
  const store = new KitchenStore({
    households: households.gateway,
    recipes: recipes.repository,
    shopping: shopping.repository,
    week: week.repository,
    base: shared.repository,
    friends: friends.gateway,
    links: publicRecipes.gateway,
  });
  store.open('jean');
  if (ready) {
    households.watches[0]?.emit(household());
    recipes.watches[0]?.emit(
      sources(
        [
          recipe({ id: 'cake', title: 'Cake', servings: 6, freeNote }),
          recipe({ id: 'libre', servings: null }),
        ].filter(({ id }) => ownIds.includes(id)),
        { base },
      ),
    );
    shopping.watches[0]?.emit({
      selection: [{ recipeId: 'cake', servings: 6 }],
      extras: [{ id: 'a', name: 'Éponges' }],
      checks: [{ key: 'farine', signature: '100 g', by: 'jean' }],
    });
  }
  const now = () => NOW;
  const sharing = new FriendUseCases({
    store,
    friends: friends.gateway,
    newToken: () => 'jeton',
    now,
    currentUser: () => user(),
  });
  const weekUseCases = new WeekUseCases({
    compare: kitchenLanguage.compare,
    store,
    week: week.repository,
    shopping: shopping.repository,
    now,
  });
  const links = new PublicSharing({
    language: kitchenLanguage,
    store,
    links: publicRecipes.gateway,
    recipes: recipes.repository,
    newToken: () => 'jeton',
    now,
    currentUser: () => user(),
  });
  const files: { name: string; content: string }[] = [];
  return {
    households,
    recipes,
    shopping,
    week,
    semaine: weekUseCases,
    files,
    shared,
    friends,
    publicRecipes,
    base: createBaseUseCases({ language: kitchenLanguage, store, base: shared.repository, sharing }),
    recipe: createRecipeUseCases({
      language: kitchenLanguage,
      store,
      recipes: recipes.repository,
      shopping: shopping.repository,
      download: { save: (file) => files.push(file) },
      newId: () => 'n1',
      currentUser: () => user(),
      now,
      sharing,
      links,
      week: weekUseCases,
    }),
    courses: createShoppingUseCases({
      store,
      shopping: shopping.repository,
      week: weekUseCases,
      newId: () => 'n1',
    }),
    foyer: createHouseholdUseCases({
      words: kitchenLanguage.words,
      store,
      households: households.gateway,
      currentUser: () => user(),
      newId: () => 'h1',
      newToken: () => 'jeton',
      now,
    }),
  };
};

describe('recettes', () => {
  it('enregistre une nouvelle recette sans écraser celle du même titre', () => {
    const { recipe: useCases, recipes } = setup();
    const saved = useCases.save(
      {
        ...emptyForm(kitchenLanguage.words),
        title: 'Cake',
        ingredients: [row('1 œuf')],
        steps: 'Battez.',
      },
      null,
    );
    expect(saved).toEqual({ ok: true, value: { id: 'cake-n1', unshared: false } });
    expect(recipes.calls[0]).toMatchObject([
      'save',
      'foyer',
      { id: 'cake-n1', history: [{ by: 'Jean', at: NOW.toISOString(), changes: [{ kind: 'created' }] }] },
    ]);
  });

  it('note la réalisation du jour', () => {
    const { recipe: useCases, recipes } = setup();
    useCases.markCooked('cake');
    expect(recipes.calls).toEqual([['addCooked', 'foyer', 'cake', '2026-12-23']]);
  });

  it('coupe le lien public d’une recette supprimée ou gardée pour le foyer', () => {
    const { recipe: useCases, publicRecipes } = setup();
    const link = { recipeId: 'cake', token: 'jeton' };
    publicRecipes.watches[0]?.emit([link]);
    useCases.save(formOf(recipe({ id: 'cake', title: 'Cake' })), 'cake');
    expect(publicRecipes.calls).toEqual([]);
    useCases.save(formOf(recipe({ id: 'cake', title: 'Cake', keepPrivate: true })), 'cake');
    expect(publicRecipes.calls).toEqual([['drop', 'foyer', link]]);
    useCases.remove('cake');
    expect(publicRecipes.calls).toHaveLength(2);
  });

  it('retire la recette supprimée des courses', () => {
    const { recipe: useCases, recipes, shopping } = setup();
    expect(useCases.remove('cake').ok).toBe(true);
    expect(recipes.calls).toEqual([['remove', 'foyer', 'cake']]);
    expect(shopping.calls).toEqual([['unselect', 'foyer', 'cake']]);
  });

  it('masque une recette de la base au lieu de la supprimer', () => {
    const { recipe: useCases, recipes, shopping } = setup(true, [recipe({ id: 'cake' })]);
    useCases.remove('cake');
    expect(recipes.calls).toEqual([['hide', 'foyer', 'cake']]);
    expect(shopping.calls).toEqual([['unselect', 'foyer', 'cake']]);
  });

  const original = recipe({ id: 'cake', title: 'Cake', servings: 4, steps: ['Battez.'] });

  it('modifier une recette crée une copie ; la remettre comme la base l’abandonne', () => {
    const { recipe: useCases, recipes } = setup(true, [original]);
    useCases.save({ ...formOf(original), title: 'Cake maison' }, 'cake');
    useCases.save(formOf(original), 'cake');
    expect(recipes.calls).toMatchObject([
      ['save', 'foyer', { id: 'cake', title: 'Cake maison' }],
      ['restore', 'foyer', { id: 'cake', title: 'Cake', servings: 4 }],
    ]);
  });

  it('enregistrer une recette de la base sans rien changer n’écrit rien', () => {
    const { recipe: useCases, recipes } = setup(
      true,
      [recipe({ id: 'cake', title: 'Cake', servings: 6 })],
      [],
    );
    expect(useCases.save(formOf(recipe({ id: 'cake', title: 'Cake', servings: 6 })), 'cake').ok).toBe(true);
    expect(recipes.calls).toEqual([]);
  });

  it('revient à l’originale en gardant ce que le foyer a noté', () => {
    const { recipe: useCases, recipes } = setup(true, [original], ['cake', 'libre'], 'À nous');
    expect(useCases.revert('cake').ok).toBe(true);
    expect(recipes.calls).toEqual([['restore', 'foyer', { ...original, freeNote: 'À nous' }]]);
    expect(useCases.revert('libre')).toMatchObject({ error: { code: 'recipe-not-found' } });
  });

  it('rend à la base les recettes inchangées, avec leurs notes, et garde les autres', async () => {
    const same = recipe({ id: 'cake', title: 'Cake', servings: 6 });
    const base = [same, recipe({ id: 'libre', title: 'Autre' }), recipe({ id: 'non-copiee' })];
    const { recipe: useCases, recipes } = setup(true, base, ['cake', 'libre'], 'À nous');
    expect(await useCases.adoptBase()).toEqual({ ok: true, value: 1 });
    expect(recipes.calls).toEqual([['restoreAll', 'foyer', [{ ...same, freeNote: 'À nous' }]]]);
  });

  it('un import n’écrit pas de copie pour une recette identique à la base', async () => {
    const { recipe: useCases, recipes } = setup(true, [recipe({ id: 'pareille' })]);
    const same = recipe({ id: 'pareille', freeNote: 'Notée' });
    await useCases.importFile(
      exportRecipes([same, recipe({ id: 'neuve' })], NOW, kitchenLanguage.compare),
      { replace: true },
      () => {},
    );
    expect(recipes.calls).toEqual([
      ['saveAll', 'foyer', [recipe({ id: 'neuve' })]],
      ['restoreAll', 'foyer', [same]],
    ]);
  });

  const wordFile = (...titles: string[]) =>
    JSON.stringify(
      titles.map((titre) => ({
        id: titre.toLowerCase(),
        titre,
        categorie: 'Entrées',
        ingredients: [{ ingredientId: 'farine', nom: 'farine', quantite: 1, unite: 'g' }],
        etapes: ['x'],
      })),
    );

  it('importe seulement les recettes absentes, sauf demande contraire', async () => {
    const { recipe: useCases, recipes } = setup();
    expect(await useCases.importFile(wordFile('CAKE', 'Neuf'), { replace: false }, () => {})).toEqual({
      ok: true,
      value: { added: 1, updated: 0, skipped: 1, unshared: 0 },
    });
    expect(recipes.calls).toMatchObject([['saveAll', 'foyer', [{ id: 'neuf' }]]]);
  });

  it('ne reprend que le titre d’une fiche Word déjà importée', async () => {
    const { recipe: useCases, recipes } = setup();
    expect(await useCases.importFile(wordFile('CAKE', 'Libre'), { replace: true }, () => {})).toMatchObject({
      value: { added: 0, updated: 2, skipped: 0, unshared: 0 },
    });
    expect(recipes.calls).toEqual([
      [
        'saveAll',
        'foyer',
        [
          recipe({ id: 'cake', title: 'CAKE', servings: 6 }),
          recipe({ id: 'libre', title: 'Libre', servings: null }),
        ],
      ],
    ]);
  });

  it('restaure un export en entier et n’écrit que ce qui diffère', async () => {
    const { recipe: useCases, recipes } = setup();
    const cake = recipe({ id: 'cake', title: 'Cake', servings: 6, freeNote: 'Ancienne note' });
    const file = exportRecipes([cake, recipe({ id: 'libre', servings: null })], NOW, kitchenLanguage.compare);
    expect(await useCases.importFile(file, { replace: true }, () => {})).toMatchObject({
      value: { added: 0, updated: 1, skipped: 1, unshared: 0 },
    });
    expect(recipes.calls).toEqual([['saveAll', 'foyer', [cake]]]);
  });

  it('applique un fichier de variantes, signé de son auteur, aux recettes présentes', async () => {
    const { recipe: useCases, recipes } = setup();
    const proposal = {
      ingredients: [ingredient()],
      changes: [{ index: 0, variant: { kind: 'replace', by: [ingredient({ quantity: 60 })] } }],
      added: [],
      steps: [],
    };
    const file = JSON.stringify({
      format: 'mes-recettes-variantes',
      version: 1,
      author: 'Claude AI',
      recipes: [
        { ...proposal, id: 'cake' },
        { ...proposal, id: 'absente' },
      ],
    });
    expect(await useCases.importFile(file, { replace: false }, () => {})).toEqual({
      ok: true,
      value: { added: 0, updated: 1, skipped: 1, unshared: 0 },
    });
    expect(recipes.calls).toMatchObject([
      [
        'saveAll',
        'foyer',
        [
          {
            id: 'cake',
            ingredients: [{ quantity: 100, variant: { by: [{ quantity: 60 }] } }],
            history: [{ by: 'Claude AI', at: NOW.toISOString(), changes: [{ kind: 'changed' }] }],
          },
        ],
      ],
    ]);
  });

  it('exporte les recettes du foyer dans un fichier daté', () => {
    const { recipe: useCases, files } = setup();
    expect(useCases.exportFile()).toEqual({ ok: true, value: 2 });
    expect(files).toMatchObject([{ name: 'mes-recettes-2026-12-23.json' }]);
    expect(setup(false).recipe.exportFile()).toMatchObject({ error: { code: 'household-not-ready' } });
  });

  it('échoue proprement avant l’ouverture du foyer', () => {
    expect(setup(false).recipe.markCooked('cake')).toMatchObject({ error: { code: 'household-not-ready' } });
  });
});

describe('recettes d’amis', () => {
  const theirs = recipe({ id: 'soupe', title: 'Soupe', steps: ['Mixez.'] });
  const withFriend = (...args: Parameters<typeof setup>) => {
    const kitchen = setup(...args);
    kitchen.friends.watches[0]?.emit([friend({ recipes: [theirs] })]);
    return kitchen;
  };

  it('la modifier crée une copie, qui n’est jamais renvoyée aux amis', () => {
    const { recipe: useCases, recipes, friends } = withFriend();
    expect(useCases.save(formOf(theirs), 'soupe').ok).toBe(true);
    expect(recipes.calls).toEqual([]);
    useCases.save({ ...formOf(theirs), title: 'Soupe maison' }, 'soupe');
    expect(recipes.calls).toMatchObject([
      ['save', 'foyer', { id: 'soupe', title: 'Soupe maison', copiedFrom: 'voisins' }],
    ]);
    expect(friends.calls).toEqual([]);
  });

  it('la supprimer la masque', () => {
    const { recipe: useCases, recipes } = withFriend();
    useCases.remove('soupe');
    expect(recipes.calls).toEqual([['hide', 'foyer', 'soupe']]);
  });

  it('une copie revient à l’originale en gardant ses notes', () => {
    const { recipe: useCases, recipes } = withFriend();
    recipes.watches[0]?.emit(
      sources([{ ...theirs, title: 'Maison', copiedFrom: 'voisins', freeNote: 'À nous' }]),
    );
    useCases.revert('soupe');
    useCases.save(formOf(theirs), 'soupe');
    const restored = ['restore', 'foyer', { ...theirs, freeNote: 'À nous' }];
    expect(recipes.calls).toMatchObject([restored, ['restore', 'foyer', { id: 'soupe' }]]);
  });

  it('une copie survit à la fin de l’amitié et se supprime alors vraiment', () => {
    const { recipe: useCases, recipes, friends } = withFriend();
    recipes.watches[0]?.emit(sources([{ ...theirs, copiedFrom: 'voisins' }]));
    friends.watches[0]?.emit([]);
    useCases.remove('soupe');
    expect(recipes.calls).toEqual([['remove', 'foyer', 'soupe']]);
  });

  it('ni exportées, ni prises pour déjà présentes à l’import', async () => {
    const { recipe: useCases, recipes, files } = withFriend();
    expect(useCases.exportFile()).toEqual({ ok: true, value: 2 });
    expect(files[0]?.content).not.toContain('Soupe');
    expect(
      await useCases.importFile(
        exportRecipes([theirs], NOW, kitchenLanguage.compare),
        { replace: false },
        () => {},
      ),
    ).toMatchObject({ value: { added: 1, skipped: 0 } });
    expect(recipes.calls).toEqual([['saveAll', 'foyer', [theirs]]]);
  });

  it('nos créations, imports et suppressions partent chez les amis', async () => {
    const { recipe: useCases, friends } = withFriend();
    const form = {
      ...emptyForm(kitchenLanguage.words),
      title: 'Riz',
      ingredients: [row('1 œuf')],
      steps: 'Cuire.',
    };
    useCases.save(form, null);
    useCases.save({ ...form, title: 'Secret', keepPrivate: true }, null);
    useCases.remove('cake');
    await useCases.importFile(
      exportRecipes([recipe({ id: 'x' }), recipe({ id: 'y' })], NOW, kitchenLanguage.compare),
      { replace: false },
      () => {},
    );
    expect(
      friends.calls.map(([, , , changes]) => [...(changes instanceof Map ? changes.keys() : [])]),
    ).toEqual([['riz-n1'], ['cake'], ['x', 'y']]);
  });

  it('une recette entrée dans la base n’est plus partagée, retirée elle l’est de nouveau', async () => {
    const { base, friends, recipes } = withFriend();
    await base.add('cake');
    expect(friends.calls).toEqual([['send', 'voisins', 'foyer', new Map([['cake', null]])]]);
    recipes.watches[0]?.emit(sources([recipe({ id: 'cake' })], { base: [recipe({ id: 'cake' })] }));
    await base.withdraw('cake');
    expect(friends.calls[1]).toEqual(['send', 'voisins', 'foyer', new Map([['cake', expect.any(String)]])]);
    expect(await base.add('soupe')).toMatchObject({ error: { code: 'recipe-not-found' } });
  });
});

describe('base commune', () => {
  const personal = recipe({ id: 'cake', title: 'Cake', servings: 6 });

  it('ajoute une recette du foyer absente de la base', async () => {
    const { base, shared } = setup();
    expect((await base.add('cake')).ok).toBe(true);
    expect(shared.calls).toEqual([['publish', [personal]]]);
    expect(await base.add('absente')).toMatchObject({ error: { code: 'recipe-not-found' } });
  });

  it('la version du foyer ne remplace jamais l’originale', async () => {
    const { base, shared } = setup(true, [recipe({ id: 'cake', title: 'Original' })]);
    expect(await base.add('cake')).toMatchObject({ error: { code: 'recipe-already-shared' } });
    expect(shared.calls).toEqual([]);
  });

  it('corrige l’originale, pas la version du foyer', async () => {
    const original = recipe({ id: 'cake', title: 'Original', servings: 8 });
    const { base, shared, recipes } = setup(true, [original]);
    expect(
      await base.save({ ...formOf(original), title: 'Corrigé', adaptedSteps: 'À nous.' }, 'cake'),
    ).toEqual({ ok: true, value: undefined });
    expect(shared.calls).toEqual([['publish', [{ ...original, title: 'Corrigé' }]]]);
    expect(recipes.calls).toEqual([]);
  });

  it('n’écrit rien si l’originale est inchangée, et refuse une saisie incomplète', async () => {
    const original = recipe({ id: 'cake' });
    const { base, shared } = setup(true, [original]);
    expect((await base.save(formOf(original), 'cake')).ok).toBe(true);
    expect(await base.save({ ...formOf(original), title: ' ' }, 'cake')).toMatchObject({
      error: { code: 'recipe-title-empty' },
    });
    expect(await base.save(formOf(original), 'libre')).toMatchObject({ error: { code: 'recipe-not-found' } });
    expect(shared.calls).toEqual([]);
  });

  it('n’envoie d’un fichier que les recettes nouvelles ou corrigées', async () => {
    const same = recipe({ id: 'pareille' });
    const { base, shared } = setup(true, [same, recipe({ id: 'corrigee', title: 'Avant' })]);
    const file = exportRecipes(
      [
        recipe({ id: 'pareille', freeNote: 'À nous', cookedOn: ['2026-12-24'] }),
        recipe({ id: 'corrigee', title: 'Après' }),
        recipe({ id: 'neuve' }),
      ],
      NOW,
      kitchenLanguage.compare,
    );
    expect(await base.importFile(file, () => {})).toEqual({
      ok: true,
      value: { added: 1, updated: 1, skipped: 1, unshared: 0 },
    });
    expect(shared.calls).toEqual([
      ['publish', [recipe({ id: 'neuve' }), recipe({ id: 'corrigee', title: 'Après' })]],
    ]);
  });
});

describe('courses', () => {
  it('ajoute une recette avec les portions de la fiche, ou une seule', () => {
    const { courses, shopping } = setup();
    courses.select('cake', null);
    courses.select('libre', null);
    courses.select('cake', 4);
    expect(shopping.calls.map((call) => call[2])).toEqual([
      { recipeId: 'cake', servings: 6 },
      { recipeId: 'libre', servings: 1 },
      { recipeId: 'cake', servings: 4 },
    ]);
  });

  it('coche avec la quantité vue, et décoche', () => {
    const { courses, shopping } = setup();
    const item = { key: 'farine', signature: '100 g', checked: false };
    courses.toggle(item, 'jean');
    courses.toggle({ ...item, checked: true }, 'jean');
    expect(shopping.calls).toEqual([
      ['check', 'foyer', { key: 'farine', signature: '100 g', by: 'jean' }],
      ['uncheck', 'foyer', 'farine'],
    ]);
  });

  it('refuse un ajout vide et en crée un propre', () => {
    const { courses, shopping } = setup();
    expect(courses.addExtra('  ')).toMatchObject({ error: { code: 'extra-name-empty' } });
    courses.addExtra(' Papier   cuisson ');
    expect(shopping.calls).toEqual([['addExtra', 'foyer', { id: 'n1', name: 'Papier cuisson' }]]);
  });

  it('vide la liste à la fin des courses', () => {
    const { courses, shopping } = setup();
    courses.finish();
    expect(shopping.calls[0]).toMatchObject([
      'clear',
      'foyer',
      { selection: [{ recipeId: 'cake' }], extras: [{ id: 'a' }] },
    ]);
  });
});

describe('foyer', () => {
  it('se crée avec son propriétaire', async () => {
    const { foyer, households } = setup(false);
    expect(await foyer.create(' Chez nous ')).toMatchObject({ ok: true });
    expect(households.calls[0]).toEqual([
      'create',
      { id: 'h1', name: 'Chez nous', ownerId: 'jean', memberIds: ['jean'], memberNames: { jean: 'Jean' } },
    ]);
  });

  it('invite pour sept jours', async () => {
    const { foyer, households } = setup();
    expect(await foyer.invite()).toEqual({ ok: true, value: 'jeton' });
    expect(households.calls[0]).toMatchObject([
      'createInvitation',
      { token: 'jeton', householdId: 'foyer', expiresAt: new Date(2026, 11, 30, 12).toISOString() },
    ]);
  });

  const invitation = {
    token: 'jeton',
    householdId: 'autre',
    householdName: 'Chez eux',
    invitedBy: 'paul',
    expiresAt: '2026-12-30T00:00:00.000Z',
    usedBy: null,
  };

  it.each([
    [null, 'invitation-not-found'],
    [{ ...invitation, expiresAt: '2026-12-01T00:00:00.000Z' }, 'invitation-expired'],
    [{ ...invitation, usedBy: 'luc' }, 'invitation-used'],
    [{ ...invitation, householdId: 'foyer' }, 'invitation-already-member'],
  ])('refuse un lien inutilisable', async (stored, code) => {
    const { foyer, households } = setup();
    if (stored) {
      households.invitations.set('jeton', stored);
    }
    expect(await foyer.openInvitation('jeton')).toMatchObject({ ok: false, error: { code } });
  });

  it('accepte une invitation valable', async () => {
    const { foyer, households } = setup(false);
    households.invitations.set('jeton', invitation);
    expect(await foyer.accept('jeton')).toMatchObject({ ok: true });
    expect(households.calls[0]).toEqual(['acceptInvitation', invitation, { id: 'jean', name: 'Jean' }]);
  });
});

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
    const { courses, week } = opened([]);
    courses.select('cake', null);
    courses.select('cake', 8);
    expect(week.calls).toEqual([
      ['keep', 'foyer', 'cake', 6],
      ['keep', 'foyer', 'cake', 8],
    ]);
  });

  it('remise aux courses, la recette reprend ses portions de la semaine', () => {
    const { courses, shopping } = opened([{ recipeId: 'cake', servings: 3, slot: null }]);
    courses.select('cake', null);
    expect(shopping.calls).toEqual([['select', 'foyer', { recipeId: 'cake', servings: 3 }]]);
  });

  it('terminer les courses ne touche pas à la semaine', () => {
    const { courses, week } = opened([{ recipeId: 'cake', servings: 6, slot: null }]);
    courses.finish();
    expect(week.calls).toEqual([]);
  });

  it.each([
    ['à placer', null, [['remove', 'foyer', 'cake']]],
    ['d’une semaine terminée', LAST_WEEK, [['remove', 'foyer', 'cake']]],
    ['de cette semaine, au jour passé', YESTERDAY, []],
    ['déjà placée', TOMORROW, []],
  ])('retirée des courses, une recette %s', (_, slot, calls) => {
    const { courses, week } = opened([{ recipeId: 'cake', servings: 6, slot }]);
    courses.unselect('cake');
    expect(week.calls).toEqual(calls);
  });

  it('déplace une recette en gardant ses portions', () => {
    const { semaine, week } = opened([{ recipeId: 'cake', servings: 3, slot: null }]);
    semaine.place('cake', TOMORROW);
    semaine.place('cake', null);
    expect(week.calls).toEqual([
      ['place', 'foyer', { recipeId: 'cake', servings: 3, slot: TOMORROW }],
      ['place', 'foyer', { recipeId: 'cake', servings: 3, slot: null }],
    ]);
  });

  it('retirée de la semaine, une recette quitte aussi les courses, sans être notée comme faite', () => {
    const { semaine, week, shopping, recipes } = opened([{ recipeId: 'cake', servings: 6, slot: TOMORROW }]);
    semaine.withdraw('cake');
    expect(week.calls).toEqual([['remove', 'foyer', 'cake']]);
    expect(shopping.calls).toEqual([['unselect', 'foyer', 'cake']]);
    expect(recipes.calls).toEqual([]);
  });

  it('retirée de la semaine, une recette hors des courses n’y change rien', () => {
    const { semaine, week, shopping } = opened([{ recipeId: 'libre', servings: 1, slot: null }]);
    semaine.withdraw('libre');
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
    expect(setup(false).semaine.place('cake', TOMORROW)).toEqual({
      ok: false,
      error: { code: 'household-not-ready' },
    });
  });
});
