import { ingredient, line, recipe } from '@tests/support/fixtures';
import { recipeReading } from '@tests/support/recipeReading';
import type { LegacyAdaptation } from '@/adapters/recipes/interface';
import { LegacyVariant } from '@/adapters/recipes/LegacyVariant';
import { RecipeUpgrade } from '@/adapters/recipes/RecipeUpgrade';

const replace = (text: string): LegacyAdaptation => ({ kind: 'replace', text });

const convert = (original: ReturnType<typeof ingredient>, adaptation: LegacyAdaptation) =>
  new LegacyVariant(original, adaptation, recipeReading).variant;

describe('LegacyVariant', () => {
  it.each([
    ['40 g', { quantity: 40, quantityMax: null, unit: 'g' }],
    ['125', { quantity: 125, quantityMax: null, unit: 'g' }],
    ['350-400 g', { quantity: 350, quantityMax: 400, unit: 'g' }],
    ['2 c. à s. max', { quantity: 2, quantityMax: null, unit: 'cs', note: 'maximum' }],
  ])('lit « %s » comme un changement de quantité', (text, change) => {
    expect(convert(ingredient(), replace(text))).toEqual({
      kind: 'replace',
      by: [ingredient(change)],
    });
  });

  it('lit une quantité suivie d’un ingrédient du catalogue', () => {
    expect(convert(ingredient(), replace('2 oeufs'))).toEqual({
      kind: 'replace',
      by: [ingredient({ ingredientId: 'oeuf', name: 'oeufs', quantity: 2, unit: null })],
    });
  });

  it.each(['complète', 'à limiter', '0 ou 3%', '80 complet', '300 ou boeuf hachée 5%', 'jus de citron'])(
    'laisse « %s » à préciser',
    (text) => {
      expect(convert(ingredient(), replace(text))).toEqual({ kind: 'unclear', text });
    },
  );

  it('reprend retraits et ajouts', () => {
    expect(convert(ingredient(), { kind: 'remove', text: '' })).toEqual({ kind: 'remove' });
    expect(convert(ingredient(), { kind: 'add', text: '' })).toEqual({ kind: 'add' });
  });
});

describe('RecipeUpgrade', () => {
  it('convertit les lignes d’une recette enregistrée avant les variantes structurées', () => {
    const { variant: _variant, ...stored } = line();
    const old = { ...recipe(), ingredients: [{ ...stored, adaptation: replace('40 g') }, { ...stored }] };
    expect(new RecipeUpgrade(old, recipeReading).recipe).toEqual(
      recipe({
        ingredients: [
          line({ variant: { kind: 'replace', by: [ingredient({ quantity: 40 })] } }),
          line({ variant: null }),
        ],
      }),
    );
  });

  it('ne touche pas une recette à jour', () => {
    const current = recipe({ ingredients: [line({ variant: { kind: 'remove' } })] });
    expect(new RecipeUpgrade(current, recipeReading).recipe).toEqual(current);
  });
});
