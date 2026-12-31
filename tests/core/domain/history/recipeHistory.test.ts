import { ingredient, line, recipe } from '@tests/support/fixtures';
import { RecipeChanges } from '@/core/domain/history/RecipeChanges';
import { RecipeHistory } from '@/core/domain/history/RecipeHistory';

const AT = '2026-12-23T12:00:00.000Z';
const cream = ingredient({ ingredientId: 'creme', name: 'crème', quantity: 25, unit: 'cl' });
const light = ingredient({ ingredientId: 'creme-15', name: 'crème 15%', quantity: 25, unit: 'cl' });
const before = recipe({ ingredients: [line(), line(cream)] });

describe('RecipeChanges', () => {
  it('ne trouve rien entre deux versions identiques', () => {
    expect(new RecipeChanges(before, before).all).toEqual([]);
  });

  it('note une création', () => {
    expect(new RecipeChanges(null, before).all).toEqual([{ kind: 'created' }]);
  });

  it('compare ce qui est utilisé, variantes comprises', () => {
    const after = recipe({
      ingredients: [
        line({ variant: { kind: 'replace', by: [ingredient({ quantity: 80 })] } }),
        line({ ...cream, variant: { kind: 'replace', by: [light] } }),
      ],
    });
    expect(new RecipeChanges(before, after).all).toEqual([
      { kind: 'changed', from: ingredient(), to: ingredient({ quantity: 80 }) },
      { kind: 'removed', ingredient: cream },
      { kind: 'added', ingredient: light },
    ]);
  });

  it('suit un ingrédient présent plusieurs fois', () => {
    const twice = recipe({ ingredients: [line(), line({ quantity: 50 })] });
    const after = recipe({ ingredients: [line(), line({ quantity: 30 })] });
    expect(new RecipeChanges(twice, after).all).toEqual([
      { kind: 'changed', from: ingredient({ quantity: 50 }), to: ingredient({ quantity: 30 }) },
    ]);
  });

  it('nomme les autres champs modifiés, sans les notes ni les réalisations', () => {
    const after = {
      ...before,
      title: 'Autre',
      batchCooking: true,
      steps: ['Cuisez.'],
      freeNote: 'x',
      cookedOn: ['2026-12-23'],
    };
    expect(new RecipeChanges(before, after).all).toEqual([
      { kind: 'field', field: 'title' },
      { kind: 'field', field: 'batchCooking' },
      { kind: 'field', field: 'steps' },
    ]);
  });
});

describe('RecipeHistory', () => {
  it('signe une modification à la suite des précédentes', () => {
    const first = { at: '2026-12-01T12:00:00.000Z', by: 'Anne', changes: [] };
    const known = { ...before, history: [first] };
    const after = { ...known, title: 'Autre' };
    expect(new RecipeHistory(known, after).signed({ by: 'Jean', at: AT }).history).toEqual([
      first,
      { at: AT, by: 'Jean', changes: [{ kind: 'field', field: 'title' }] },
    ]);
  });

  it('n’ajoute rien quand rien ne change', () => {
    expect(new RecipeHistory(before, before).signed({ by: 'Jean', at: AT })).toEqual(before);
  });

  it('garde les cinquante dernières modifications', () => {
    const history = Array.from({ length: 50 }, (_, index) => ({ at: AT, by: `Jean ${index}`, changes: [] }));
    const known = { ...before, history };
    const signed = new RecipeHistory(known, { ...known, title: 'Autre' }).signed({ by: 'Anne', at: AT });
    expect(signed.history).toHaveLength(50);
    expect(signed.history[0]?.by).toBe('Jean 1');
    expect(signed.history[49]?.by).toBe('Anne');
  });
});
