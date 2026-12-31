import { ingredient, recipe } from '@tests/support/fixtures';
import { NOW, setup, theirs, withFriend } from '@tests/support/kitchen';
import type { RecipeFile } from '@/core/domain/recipe-transfer/interface';

describe('import et export', () => {
  it('un import n’écrit pas de copie pour une recette identique à la base', async () => {
    const { recipeTransfer: useCases, recipes, holding } = setup(true, [recipe({ id: 'pareille' })]);
    const same = recipe({ id: 'pareille', freeNote: 'Notée' });
    await useCases.importFile(
      holding({ complete: true, recipes: [same, recipe({ id: 'neuve' })] }),
      { replace: true },
      () => {},
    );
    expect(recipes.calls).toEqual([
      ['saveAll', 'foyer', [recipe({ id: 'neuve' })]],
      ['restoreAll', 'foyer', [same]],
    ]);
  });

  /** Fiches Word : seuls leurs titres comptent pour une recette déjà présente. */
  const wordFile = (...titles: string[]): RecipeFile => ({
    complete: false,
    recipes: titles.map((title) => recipe({ id: title.toLowerCase(), title })),
  });

  it('importe seulement les recettes absentes, sauf demande contraire', async () => {
    const { recipeTransfer: useCases, recipes, holding } = setup();
    expect(
      await useCases.importFile(holding(wordFile('CAKE', 'Neuf')), { replace: false }, () => {}),
    ).toEqual({
      ok: true,
      value: { added: 1, updated: 0, skipped: 1, unshared: 0 },
    });
    expect(recipes.calls).toMatchObject([['saveAll', 'foyer', [{ id: 'neuf' }]]]);
  });

  it('ne reprend que le titre d’une fiche Word déjà importée', async () => {
    const { recipeTransfer: useCases, recipes, holding } = setup();
    expect(
      await useCases.importFile(holding(wordFile('CAKE', 'Libre')), { replace: true }, () => {}),
    ).toMatchObject({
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
    const { recipeTransfer: useCases, recipes, holding } = setup();
    const cake = recipe({ id: 'cake', title: 'Cake', servings: 6, freeNote: 'Ancienne note' });
    const file = holding({ complete: true, recipes: [cake, recipe({ id: 'libre', servings: null })] });
    expect(await useCases.importFile(file, { replace: true }, () => {})).toMatchObject({
      value: { added: 0, updated: 1, skipped: 1, unshared: 0 },
    });
    expect(recipes.calls).toEqual([['saveAll', 'foyer', [cake]]]);
  });

  it('applique un fichier de variantes, signé de son auteur, aux recettes présentes', async () => {
    const { recipeTransfer: useCases, recipes, holding } = setup();
    const proposal = {
      ingredients: [ingredient()],
      changes: [{ index: 0, variant: { kind: 'replace' as const, by: [ingredient({ quantity: 60 })] } }],
      added: [],
      steps: [],
    };
    const file = holding({
      author: 'Claude AI',
      proposals: [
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

  it('exporte les recettes du foyer dans un fichier daté, par ordre de titre', () => {
    const { recipeTransfer: useCases, files } = setup();
    expect(useCases.exportFile()).toEqual({ ok: true, value: 2 });
    expect(files).toMatchObject([{ name: 'mes-recettes-2026-12-23.json', content: 'Cake, Recette' }]);
    expect(setup(false).recipeTransfer.exportFile()).toMatchObject({
      error: { code: 'household-not-ready' },
    });
  });
});

describe('import et export, avec des amis', () => {
  it('ni exportées, ni prises pour déjà présentes à l’import', async () => {
    const { recipeTransfer: useCases, recipes, files, holding } = withFriend();
    expect(useCases.exportFile()).toEqual({ ok: true, value: 2 });
    expect(files[0]?.content).not.toContain('Soupe');
    expect(
      await useCases.importFile(holding({ complete: true, recipes: [theirs] }), { replace: false }, () => {}),
    ).toMatchObject({ value: { added: 1, skipped: 0 } });
    expect(recipes.calls).toEqual([['saveAll', 'foyer', [theirs]]]);
  });
});
