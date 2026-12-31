import { ingredient, recipe } from '@tests/support/fixtures';
import { NOW, setup, theirs, withFriend } from '@tests/support/kitchen';
import { exportRecipes } from '@/core/domain/recipe-transfer/exportRecipes';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

describe('import et export', () => {
  it('un import n’écrit pas de copie pour une recette identique à la base', async () => {
    const { recipeTransfer: useCases, recipes } = setup(true, [recipe({ id: 'pareille' })]);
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
    const { recipeTransfer: useCases, recipes } = setup();
    expect(await useCases.importFile(wordFile('CAKE', 'Neuf'), { replace: false }, () => {})).toEqual({
      ok: true,
      value: { added: 1, updated: 0, skipped: 1, unshared: 0 },
    });
    expect(recipes.calls).toMatchObject([['saveAll', 'foyer', [{ id: 'neuf' }]]]);
  });

  it('ne reprend que le titre d’une fiche Word déjà importée', async () => {
    const { recipeTransfer: useCases, recipes } = setup();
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
    const { recipeTransfer: useCases, recipes } = setup();
    const cake = recipe({ id: 'cake', title: 'Cake', servings: 6, freeNote: 'Ancienne note' });
    const file = exportRecipes([cake, recipe({ id: 'libre', servings: null })], NOW, kitchenLanguage.compare);
    expect(await useCases.importFile(file, { replace: true }, () => {})).toMatchObject({
      value: { added: 0, updated: 1, skipped: 1, unshared: 0 },
    });
    expect(recipes.calls).toEqual([['saveAll', 'foyer', [cake]]]);
  });

  it('applique un fichier de variantes, signé de son auteur, aux recettes présentes', async () => {
    const { recipeTransfer: useCases, recipes } = setup();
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
    const { recipeTransfer: useCases, files } = setup();
    expect(useCases.exportFile()).toEqual({ ok: true, value: 2 });
    expect(files).toMatchObject([{ name: 'mes-recettes-2026-12-23.json' }]);
    expect(setup(false).recipeTransfer.exportFile()).toMatchObject({
      error: { code: 'household-not-ready' },
    });
  });
});

describe('import et export, avec des amis', () => {
  it('ni exportées, ni prises pour déjà présentes à l’import', async () => {
    const { recipeTransfer: useCases, recipes, files } = withFriend();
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
});
