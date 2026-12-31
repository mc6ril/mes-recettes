import { recipe } from '@tests/support/fixtures';
import { recipeReading } from '@tests/support/recipeReading';
import { ReceivedRecipes } from '@/adapters/recipes/ReceivedRecipes';
import { SharedRecipes } from '@/core/domain/friends/SharedRecipes';

describe('recettes reçues', () => {
  const stored = (overrides: object) => JSON.stringify({ ...recipe({ id: 'a' }), ...overrides });

  it('relit ce qu’un autre foyer a partagé', () => {
    const own = recipe({ id: 'a', notes: ['Personnelle'] });
    const { contents } = new SharedRecipes({ base: [], recipes: [own], ownIds: ['a'] });
    expect(new ReceivedRecipes(Object.fromEntries(contents), recipeReading).recipes).toEqual([
      recipe({ id: 'a' }),
    ]);
  });

  it('ignore une recette invalide et garde les autres', () => {
    const { recipes } = new ReceivedRecipes(
      {
        a: stored({}),
        illisible: '{',
        nombre: 3,
        usurpee: stored({}),
        incomplete: stored({ id: 'incomplete', steps: 'x' }),
      },
      recipeReading,
    );
    expect(recipes).toEqual([recipe({ id: 'a' })]);
    expect(new ReceivedRecipes('x', recipeReading).recipes).toEqual([]);
  });

  it('écarte ce qu’un ami n’a pas à transmettre', () => {
    const { recipes } = new ReceivedRecipes(
      { a: stored({ freeNote: 'x', keepPrivate: true }) },
      recipeReading,
    );
    expect(recipes).toEqual([recipe({ id: 'a' })]);
  });
});
