import { sources } from '@tests/support/fakes';
import { recipe, row } from '@tests/support/fixtures';
import { formOf, NOW, setup, theirs, withFriend } from '@tests/support/kitchen';
import { emptyForm } from '@/core/domain/recipe-form/model';
import { exportRecipes } from '@/core/domain/recipe-transfer/exportRecipes';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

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

  it('échoue proprement avant l’ouverture du foyer', () => {
    expect(setup(false).recipe.markCooked('cake')).toMatchObject({ error: { code: 'household-not-ready' } });
  });
});

describe('recettes d’amis', () => {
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

  it('nos créations, imports et suppressions partent chez les amis', async () => {
    const { recipe: useCases, recipeTransfer, friends } = withFriend();
    const form = {
      ...emptyForm(kitchenLanguage.words),
      title: 'Riz',
      ingredients: [row('1 œuf')],
      steps: 'Cuire.',
    };
    useCases.save(form, null);
    useCases.save({ ...form, title: 'Secret', keepPrivate: true }, null);
    useCases.remove('cake');
    await recipeTransfer.importFile(
      exportRecipes([recipe({ id: 'x' }), recipe({ id: 'y' })], NOW, kitchenLanguage.compare),
      { replace: false },
      () => {},
    );
    expect(
      friends.calls.map(([, , , changes]) => [...(changes instanceof Map ? changes.keys() : [])]),
    ).toEqual([['riz-n1'], ['cake'], ['x', 'y']]);
  });
});
