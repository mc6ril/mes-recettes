import { BaseCandidates } from '@/core/base/BaseCandidates';
import { BaseMatch } from '@/core/base/BaseMatch';
import { BasePublication } from '@/core/base/BasePublication';
import { RecipeBook } from '@/core/base/RecipeBook';
import { line, recipe } from '../support/fixtures';

describe('recettes vues par un foyer', () => {
  const base = [recipe({ id: 'a', title: 'A' }), recipe({ id: 'b', title: 'B' })];

  it('la version du foyer remplace celle de la base, ses notes s’ajoutent à toutes', () => {
    const own = [recipe({ id: 'b', title: 'B maison' }), recipe({ id: 'c', title: 'C' })];
    const notebooks = new Map([['a', { freeNote: 'Bien' }]]);
    expect(new RecipeBook({ base, own, removedIds: [], notebooks }).collection).toEqual({
      recipes: [recipe({ id: 'a', title: 'A', freeNote: 'Bien' }), ...own],
      base,
      ownIds: ['b', 'c'],
      hiddenIds: [],
    });
  });

  it('une recette de la base supprimée par le foyer est masquée, les autres sont oubliées', () => {
    const { recipes, hiddenIds } = new RecipeBook({
      base,
      own: [],
      removedIds: ['b', 'ancienne'],
      notebooks: new Map(),
    }).collection;
    expect(recipes).toEqual([base[0]]);
    expect(hiddenIds).toEqual(['b']);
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
  const [shared, changed, own] = [
    recipe({ id: 'a' }),
    recipe({ id: 'b', title: 'Maison' }),
    recipe({ id: 'c' }),
  ];
  const collection = {
    recipes: [shared, changed, own],
    base: [shared, recipe({ id: 'b' })],
    ownIds: ['b', 'c'],
    hiddenIds: [],
  };
  expect(new BaseCandidates(collection).recipes).toEqual([own]);
});
