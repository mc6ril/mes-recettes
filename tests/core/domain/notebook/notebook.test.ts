import { recipe } from '@tests/support/fixtures';
import { NotedRecipe } from '@/core/domain/notebook/NotedRecipe';
import { RecipeParts } from '@/core/domain/notebook/RecipeParts';

const NOTED = {
  notes: ['Trop cuit'],
  healthNotes: ['Petite part'],
  suggestions: ['80 g jambon'],
  freeNote: 'Moins de sel',
  lastCooked: '2023-08',
  cookedOn: ['2023-08', '2023-08'],
};

describe('carnet du foyer', () => {
  it('sépare la recette de ce que le foyer en a noté, puis réunit les deux', () => {
    const cake = recipe({ id: 'cake', ...NOTED });
    const { content, notebook } = new RecipeParts(cake);
    expect(notebook).toEqual(NOTED);
    expect(Object.keys(content).filter((key) => key in NOTED)).toEqual([]);
    expect(new NotedRecipe(recipe({ ...content }), notebook).recipe).toEqual(cake);
  });

  it('une cuisson ajoutée ne fait pas oublier celles encore gardées dans la recette', () => {
    const { recipe: noted } = new NotedRecipe(recipe(NOTED), {
      lastCooked: '2026-12-25',
      cookedOn: ['2026-12-25'],
    });
    expect(noted).toMatchObject({
      ...NOTED,
      lastCooked: '2026-12-25',
      cookedOn: ['2023-08', '2023-08', '2026-12-25'],
    });
  });

  it('une note effacée le reste, même si la recette garde l’ancienne', () => {
    expect(new NotedRecipe(recipe(NOTED), { freeNote: '' }).recipe.freeNote).toBe('');
  });
});
