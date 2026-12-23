import { emptyForm, fromForm, toForm } from '@/core/recettes/form';
import { line, recipe } from '../support/fixtures';

const filled = {
  ...emptyForm(),
  title: '  Cake ',
  ingredients: '150 g farine\n\n3 œufs',
  steps: 'Mélangez.\n\nEnfournez.',
};

describe('fromForm', () => {
  it('crée une recette avec un identifiant tiré du titre', () => {
    const result = fromForm(filled, { existing: null, takenIds: [] });
    expect(result).toMatchObject({
      ok: true,
      value: { id: 'cake', title: 'Cake', steps: ['Mélangez.', 'Enfournez.'] },
    });
    expect(result.ok && result.value.ingredients.map(({ ingredientId }) => ingredientId)).toEqual([
      'farine',
      'oeuf',
    ]);
  });

  it('ne prend pas l’identifiant d’une autre recette', () => {
    const result = fromForm(filled, { existing: null, takenIds: ['cake', 'cake-2'] });
    expect(result.ok && result.value.id).toBe('cake-3');
  });

  it.each([
    ['title', 'recipe-title-empty'],
    ['ingredients', 'recipe-ingredients-empty'],
    ['steps', 'recipe-steps-empty'],
  ] as const)('refuse sans %s', (field, code) => {
    expect(fromForm({ ...filled, [field]: ' ' }, { existing: null, takenIds: [] })).toEqual({
      ok: false,
      error: { code },
    });
  });

  it('refuse un temps qui n’est pas un nombre', () => {
    expect(
      fromForm({ ...filled, totalMinutes: 'une heure' }, { existing: null, takenIds: [] }),
    ).toMatchObject({
      error: { code: 'recipe-number-invalid' },
    });
  });

  it('garde ce que le formulaire ne montre pas', () => {
    const existing = recipe({
      ingredients: [
        line({ adaptation: { kind: 'replace', text: '40 g' } }),
        line({ ingredientId: 'miel', name: 'miel' }),
      ],
      healthNotes: ['À limiter'],
      cookedOn: ['2023-08'],
    });
    const form = { ...toForm(existing), title: 'Nouveau titre' };
    const result = fromForm(form, { existing, takenIds: [existing.id] });
    expect(result).toEqual({ ok: true, value: { ...existing, title: 'Nouveau titre' } });
  });
});
