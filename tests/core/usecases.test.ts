import { exportRecipes } from '@/core/recettes/exportRecipes';
import { emptyForm, newRow } from '@/core/recettes/form';
import type { Recipe } from '@/core/recettes/model';
import { KitchenStore } from '@/core/store/KitchenStore';
import { createBaseUseCases } from '@/core/usecases/base';
import { createHouseholdUseCases } from '@/core/usecases/household';
import { createRecipeUseCases } from '@/core/usecases/recipes';
import { createShoppingUseCases } from '@/core/usecases/shopping';
import {
  fakeBase,
  fakeHouseholds,
  fakeRecipes,
  fakeShopping,
  household,
  shelves,
  user,
} from '../support/fakes';
import { ingredient, recipe } from '../support/fixtures';

const NOW = new Date(2026, 11, 23, 12);

const setup = (ready = true, base: Recipe[] = [], hiddenIds: string[] = []) => {
  const households = fakeHouseholds();
  const recipes = fakeRecipes();
  const shopping = fakeShopping();
  const shared = fakeBase();
  const store = new KitchenStore({
    households: households.gateway,
    recipes: recipes.repository,
    shopping: shopping.repository,
    base: shared.repository,
  });
  store.open('jean');
  if (ready) {
    households.watches[0]?.emit(household());
    recipes.watches[0]?.emit(
      shelves([recipe({ id: 'cake', title: 'Cake', servings: 6 }), recipe({ id: 'libre', servings: null })], {
        base,
        hiddenIds,
      }),
    );
    shopping.watches[0]?.emit({
      selection: [{ recipeId: 'cake', servings: 6 }],
      extras: [{ id: 'a', name: 'Éponges' }],
      checks: [{ key: 'farine', signature: '100 g', by: 'jean' }],
    });
  }
  const now = () => NOW;
  const files: { name: string; content: string }[] = [];
  return {
    households,
    recipes,
    shopping,
    files,
    shared,
    base: createBaseUseCases({ store, base: shared.repository }),
    recipe: createRecipeUseCases({
      store,
      recipes: recipes.repository,
      shopping: shopping.repository,
      download: { save: (file) => files.push(file) },
      currentUser: () => user(),
      now,
    }),
    courses: createShoppingUseCases({ store, shopping: shopping.repository, newId: () => 'n1' }),
    foyer: createHouseholdUseCases({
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
      { ...emptyForm(), title: 'Cake', ingredients: [newRow('1 œuf')], steps: 'Battez.' },
      null,
    );
    expect(saved).toEqual({ ok: true, value: 'cake-2' });
    expect(recipes.calls[0]).toMatchObject([
      'save',
      'foyer',
      { id: 'cake-2', history: [{ by: 'Jean', at: NOW.toISOString(), changes: [{ kind: 'created' }] }] },
    ]);
  });

  it('note la réalisation du jour', () => {
    const { recipe: useCases, recipes } = setup();
    useCases.markCooked('cake');
    expect(recipes.calls).toEqual([['addCooked', 'foyer', 'cake', '2026-12-23']]);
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

  it('une nouvelle recette ne prend pas la place d’une recette masquée', () => {
    const { recipe: useCases } = setup(true, [recipe({ id: 'riz' })], ['riz']);
    const form = { ...emptyForm(), title: 'Riz', ingredients: [newRow('100 g riz')], steps: 'Cuisez.' };
    expect(useCases.save(form, null)).toEqual({ ok: true, value: 'riz-2' });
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
      value: { added: 1, updated: 0, skipped: 1 },
    });
    expect(recipes.calls).toMatchObject([['saveAll', 'foyer', [{ id: 'neuf' }]]]);
  });

  it('ne reprend que le titre d’une fiche Word déjà importée', async () => {
    const { recipe: useCases, recipes } = setup();
    expect(await useCases.importFile(wordFile('CAKE', 'Libre'), { replace: true }, () => {})).toMatchObject({
      value: { added: 0, updated: 2, skipped: 0 },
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
    const file = exportRecipes([cake, recipe({ id: 'libre', servings: null })], NOW);
    expect(await useCases.importFile(file, { replace: true }, () => {})).toMatchObject({
      value: { added: 0, updated: 1, skipped: 1 },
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
      value: { added: 0, updated: 1, skipped: 1 },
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

describe('base commune', () => {
  const personal = recipe({ id: 'cake', title: 'Cake', servings: 6 });

  it('publie une recette affichée', async () => {
    const { base, shared } = setup();
    expect((await base.publish('cake')).ok).toBe(true);
    expect(shared.calls).toEqual([['publish', [personal]]]);
    expect(await base.publish('absente')).toMatchObject({ error: { code: 'recipe-not-found' } });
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
    );
    expect(await base.importFile(file, () => {})).toEqual({
      ok: true,
      value: { added: 1, updated: 1, skipped: 1 },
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
    const item = { key: 'farine', label: '100 g', checked: false };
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
