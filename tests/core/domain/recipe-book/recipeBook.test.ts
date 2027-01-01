import { friend, line, recipe } from '@tests/support/fixtures';
import { BaseCandidates } from '@/core/domain/base/BaseCandidates';
import { BaseMatch } from '@/core/domain/base/BaseMatch';
import { BasePublication } from '@/core/domain/base/BasePublication';
import { ALL_FRIENDS } from '@/core/domain/recipe-book/interface';
import { RecipeBook } from '@/core/domain/recipe-book/RecipeBook';
import { RecipeOrigins } from '@/core/domain/recipe-book/RecipeOrigins';

describe('recettes vues par un foyer', () => {
  const base = [recipe({ id: 'a', title: 'A' }), recipe({ id: 'b', title: 'B' })];

  it('la version du foyer remplace celle de la base, ses notes s’ajoutent à toutes', () => {
    const own = [recipe({ id: 'b', title: 'B maison' }), recipe({ id: 'c', title: 'C' })];
    const notebooks = new Map([['a', { freeNote: 'Bien' }]]);
    expect(new RecipeBook({ base, own, removedIds: [], notebooks }, []).collection).toEqual({
      recipes: [recipe({ id: 'a', title: 'A', freeNote: 'Bien' }), ...own],
      base,
      ownIds: ['b', 'c'],
      hiddenIds: [],
      friendRecipes: [],
    });
  });

  it('une recette de la base supprimée par le foyer est masquée, les autres sont oubliées', () => {
    const { recipes, hiddenIds } = new RecipeBook(
      { base, own: [], removedIds: ['b', 'ancienne'], notebooks: new Map() },
      [],
    ).collection;
    expect(recipes).toEqual([base[0]]);
    expect(hiddenIds).toEqual(['b']);
  });

  it('une recette d’ami cède la place à la base, à notre version et au masquage', () => {
    const theirs = ['a', 'maison', 'masquee', 'visible'].map((id) => recipe({ id, title: 'Ami' }));
    const neighbours = friend({ recipes: theirs });
    const cousins = friend({ id: 'cousins', name: 'Les cousins', recipes: [recipe({ id: 'visible' })] });
    const { recipes, hiddenIds, friendRecipes } = new RecipeBook(
      {
        base,
        own: [recipe({ id: 'maison' })],
        removedIds: ['masquee'],
        notebooks: new Map([['visible', { freeNote: 'Bien' }]]),
      },
      [neighbours, cousins],
    ).collection;
    expect(recipes).toEqual([
      ...base,
      recipe({ id: 'maison' }),
      recipe({ id: 'visible', title: 'Ami', freeNote: 'Bien' }),
    ]);
    expect(hiddenIds).toEqual(['masquee']);
    expect(friendRecipes.map(({ householdName, recipe: { id } }) => [householdName, id])).toEqual([
      ['Les voisins', 'maison'],
      ['Les voisins', 'masquee'],
      ['Les voisins', 'visible'],
    ]);
  });
});

describe('origine d’une recette', () => {
  const theirs = ['copie', 'pareille', 'vue'].map((id) => recipe({ id, title: 'Ami' }));
  const { collection } = new RecipeBook(
    {
      base: [recipe({ id: 'base' })],
      own: [recipe({ id: 'copie', copiedFrom: 'voisins' }), recipe({ id: 'pareille' })],
      removedIds: [],
      notebooks: new Map(),
    },
    [friend({ recipes: theirs })],
  );
  const origins = new RecipeOrigins(collection);

  it('une copie a pour originale celle de l’ami, une recette à nous n’en a pas', () => {
    expect(origins.original('base')).toEqual(recipe({ id: 'base' }));
    expect(origins.original('copie')).toEqual(theirs[0]);
    expect(origins.original('vue')).toEqual(theirs[2]);
    expect(origins.original('pareille')).toBeNull();
  });

  it('on masque celle des autres, on revient à l’originale après l’avoir changée, on supprime la nôtre', () => {
    expect(origins.removal('base')).toBe('hide');
    expect(origins.removal('vue')).toBe('hide');
    expect(origins.removal('copie')).toBe('revert');
    expect(origins.removal('pareille')).toBe('remove');
  });

  it('une copie dont l’originale n’existe plus se supprime', () => {
    expect(new RecipeOrigins({ ...collection, friendRecipes: [] }).removal('copie')).toBe('remove');
  });

  it('nos recettes sont celles créées, importées ou modifiées ici', () => {
    expect(origins.ours.map(({ id }) => id)).toEqual(['copie', 'pareille']);
  });

  it('seule une recette affichée telle quelle vient d’un ami', () => {
    expect(origins.friendOf('vue')?.householdId).toBe('voisins');
    expect(origins.friendOf('copie')).toBeNull();
    expect(origins.friendOf('base')).toBeNull();
    expect(origins.sharedBy('voisins').map(({ id }) => id)).toEqual(['vue']);
    expect(origins.from('voisins').map(({ id }) => id)).toEqual(['vue']);
    expect(origins.from(ALL_FRIENDS).map(({ id }) => id)).toEqual(['vue']);
    expect(origins.from(null)).toBe(collection.recipes);
    expect(origins.from('plus-amis')).toBe(collection.recipes);
    expect(origins.household.map(({ id }) => id)).toEqual(['base', 'copie', 'pareille']);
  });
});

it('publie la recette d’origine, sans variante ni rien de personnel', () => {
  const personal = recipe({
    ingredients: [
      line({ variant: { kind: 'remove' } }),
      line({ ingredientId: 'sel', name: 'sel', variant: { kind: 'add' } }),
    ],
    adaptedSteps: ['Autrement.'],
    notes: ['Trop cuit'],
    healthNotes: ['Petite part'],
    suggestions: ['80 g jambon'],
    freeNote: 'Moins de sel',
    lastCooked: '2026-12-24',
    cookedOn: ['2026-12-24'],
    history: [{ at: '2026-12-24', by: 'Jean', changes: [{ kind: 'created' }] }],
    keepPrivate: true,
    copiedFrom: 'voisins',
  });
  expect(new BasePublication(personal).recipe).toEqual(recipe({ ingredients: [line()] }));
});

it('compare une recette à la base sans tenir compte des notes ni de l’historique', () => {
  const match = new BaseMatch([recipe({ id: 'a' })]);
  const history = [{ at: '2026-12-24', by: 'Jean', changes: [{ kind: 'created' as const }] }];
  expect(match.matches(recipe({ id: 'a', freeNote: 'Bien', cookedOn: ['2026-12-24'], history }))).toBe(true);
  expect(match.matches(recipe({ id: 'a', ingredients: [line({ variant: { kind: 'remove' } })] }))).toBe(
    false,
  );
  expect(match.matches(recipe({ id: 'b' }))).toBe(false);
});

it('propose à la base les seules recettes que le foyer est seul à avoir', () => {
  const [shared, changed, own, copy, borrowed] = [
    recipe({ id: 'a' }),
    recipe({ id: 'b', title: 'Maison' }),
    recipe({ id: 'c' }),
    recipe({ id: 'd', copiedFrom: 'voisins' }),
    recipe({ id: 'e' }),
  ];
  const collection = {
    recipes: [shared, changed, own, copy, borrowed],
    base: [shared, recipe({ id: 'b' })],
    ownIds: ['b', 'c', 'd'],
  };
  expect(new BaseCandidates(collection).recipes).toEqual([own]);
});
