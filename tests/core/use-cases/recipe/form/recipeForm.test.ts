import { ingredient, line, recipe, row } from '@tests/support/fixtures';
import { fromForm } from '@/core/use-cases/recipe/form/fromForm';
import { emptyForm, type IngredientRow, type VariantForm } from '@/core/use-cases/recipe/form/model';
import { toForm } from '@/core/use-cases/recipe/form/toForm';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

const filled = {
  ...emptyForm(kitchenLanguage.words),
  title: '  Cake ',
  ingredients: [row('150 g farine'), row(' '), row('3 œufs')],
  steps: 'Mélangez.\n\nEnfournez.',
};

describe('fromForm', () => {
  it('crée une recette avec un identifiant tiré du titre', () => {
    const result = fromForm(filled, { existing: null, suffix: 'x1', language: kitchenLanguage });
    expect(result).toMatchObject({
      ok: true,
      value: { id: 'cake-x1', title: 'Cake', steps: ['Mélangez.', 'Enfournez.'] },
    });
    expect(result.ok && result.value.ingredients.map(({ ingredientId }) => ingredientId)).toEqual([
      'farine',
      'oeuf',
    ]);
  });

  it.each([
    ['titre', { title: ' ' }, 'recipe-title-empty'],
    ['ingrédient', { ingredients: [row(' ')] }, 'recipe-ingredients-empty'],
    ['étape', { steps: ' ' }, 'recipe-steps-empty'],
  ])('refuse sans %s', (_, change, code) => {
    expect(
      fromForm({ ...filled, ...change }, { existing: null, suffix: 'x1', language: kitchenLanguage }),
    ).toEqual({
      ok: false,
      error: { code },
    });
  });

  it('lit les étapes de la variante, ou aucune', () => {
    const read = (adaptedSteps: string) =>
      fromForm({ ...filled, adaptedSteps }, { existing: null, suffix: 'x1', language: kitchenLanguage });
    expect(read('Un.\n\nDeux.')).toMatchObject({ value: { adaptedSteps: ['Un.', 'Deux.'] } });
    expect(read(' ')).toMatchObject({ value: { adaptedSteps: [] } });
  });

  it('garde le choix batch cooking à l’aller et au retour', () => {
    const existing = recipe({ batchCooking: true });
    expect(toForm(existing, kitchenLanguage.reader).batchCooking).toBe(true);
    expect(
      fromForm(
        { ...filled, batchCooking: true },
        { existing: null, suffix: 'x1', language: kitchenLanguage },
      ),
    ).toMatchObject({
      value: { batchCooking: true },
    });
  });

  it('refuse un temps qui n’est pas un nombre', () => {
    expect(
      fromForm(
        { ...filled, totalMinutes: 'une heure' },
        { existing: null, suffix: 'x1', language: kitchenLanguage },
      ),
    ).toMatchObject({
      error: { code: 'recipe-number-invalid' },
    });
  });

  it('garde ce que le formulaire ne montre pas', () => {
    const existing = recipe({
      ingredients: [
        line({ group: 'Pâte', variant: { kind: 'replace', by: [ingredient({ quantity: 40 })] } }),
        line({ name: 'farine de grand-mère', variant: { kind: 'unclear', text: 'complète' } }),
        line({ ingredientId: 'miel', name: 'miel' }),
      ],
      healthNotes: ['À limiter'],
      adaptedSteps: ['Moins cuit.'],
      cookedOn: ['2023-08'],
    });
    const form = { ...toForm(existing, kitchenLanguage.reader), title: 'Nouveau titre' };
    const result = fromForm(form, { existing, suffix: 'x1', language: kitchenLanguage });
    expect(result).toEqual({ ok: true, value: { ...existing, title: 'Nouveau titre' } });
  });
});

describe('unité hors de la liste', () => {
  const corn = line({ ingredientId: 'mais', name: 'maïs', quantity: 2, unit: 'épi' });
  const existing = recipe({ ingredients: [corn] });
  const form = toForm(existing, kitchenLanguage.reader);
  const save = (change: Partial<IngredientRow>) =>
    fromForm(
      { ...form, ingredients: form.ingredients.map((entry) => ({ ...entry, ...change })) },
      { existing, suffix: 'x1', language: kitchenLanguage },
    );

  it('reste celle de la ligne quand la quantité change', () => {
    expect(save({ quantity: '3' })).toMatchObject({
      value: { ingredients: [{ name: 'maïs', quantity: 3, unit: 'épi' }] },
    });
  });

  it('se remplace par une unité de la liste', () => {
    expect(save({ unit: 'g' })).toMatchObject({ value: { ingredients: [{ quantity: 2, unit: 'g' }] } });
  });
});

describe('variantes', () => {
  const saved = (variant: VariantForm, change: Partial<IngredientRow> = {}) =>
    fromForm(
      { ...filled, ingredients: [{ ...row('150 g farine'), variant, ...change }] },
      { existing: null, suffix: 'x1', language: kitchenLanguage },
    );
  const by = (...texts: string[]): VariantForm => ({
    kind: 'replace',
    by: texts.map((text) => row(text)),
  });

  it('remplace un ingrédient par plusieurs autres, lignes vides ignorées', () => {
    expect(saved(by('100 g farine complète', '', '50 g poudre d’amandes'))).toMatchObject({
      value: {
        ingredients: [
          {
            ingredientId: 'farine',
            variant: {
              kind: 'replace',
              by: [
                { ingredientId: 'farine-complete', quantity: 100 },
                { ingredientId: 'poudre-d-amandes', quantity: 50 },
              ],
            },
          },
        ],
      },
    });
  });

  it.each([['remove'], ['add']] as const)('enregistre « %s »', (kind) => {
    expect(saved({ kind })).toMatchObject({ value: { ingredients: [{ variant: { kind } }] } });
  });

  it('ne garde pas une variante identique à l’original', () => {
    expect(saved(by('150 g farine'))).toMatchObject({ value: { ingredients: [{ variant: null }] } });
  });

  it('refuse un remplacement sans ingrédient', () => {
    expect(saved(by(' '))).toMatchObject({ error: { code: 'recipe-variant-empty' } });
  });

  it('refuse un ingrédient absent du catalogue', () => {
    expect(saved(by('3 kumquats confits'))).toMatchObject({ error: { code: 'recipe-variant-unknown' } });
  });

  it('accepte une autre quantité d’un ingrédient d’origine hors catalogue', () => {
    expect(saved(by('2 kumquats confits'), { quantity: '3', name: 'kumquats confits' })).toMatchObject({
      value: { ingredients: [{ variant: { by: [{ quantity: 2 }] } }] },
    });
  });

  it('garde le groupe d’une ligne modifiée', () => {
    expect(saved({ kind: 'none' }, { group: 'Pâte' })).toMatchObject({
      value: { ingredients: [{ group: 'Pâte' }] },
    });
  });
});
