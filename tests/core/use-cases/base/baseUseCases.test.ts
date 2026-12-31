import { sources } from '@tests/support/fakes';
import { recipe } from '@tests/support/fixtures';
import { formOf, NOW, setup, withFriend } from '@tests/support/kitchen';
import { exportRecipes } from '@/core/domain/recipe-transfer/exportRecipes';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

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
