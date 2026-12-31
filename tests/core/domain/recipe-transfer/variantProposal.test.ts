import { ingredient, line, recipe } from '@tests/support/fixtures';
import { parseRecipeFile } from '@/core/domain/recipe-transfer/parseRecipeFile';
import { VariantProposal } from '@/core/domain/recipe-transfer/VariantProposal';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

const less = ingredient({ quantity: 60 });
const spinach = ingredient({ ingredientId: 'pousses-d-epinard', name: "pousses d'épinard", quantity: 150 });
const content = {
  id: 'recette',
  ingredients: [ingredient()],
  changes: [{ index: 0, variant: { kind: 'replace' as const, by: [less] } }],
  added: [spinach],
  steps: ['Ajoutez les épinards.'],
};
const proposal = new VariantProposal(content);

describe('VariantProposal', () => {
  it('pose les écarts en variante, sans toucher à l’original', () => {
    expect(proposal.appliedTo(recipe())).toEqual(
      recipe({
        ingredients: [
          line({ variant: { kind: 'replace', by: [less] } }),
          line({ ...spinach, variant: { kind: 'add' } }),
        ],
        adaptedSteps: ['Ajoutez les épinards.'],
      }),
    );
  });

  it.each([
    ['a déjà une variante', recipe({ ingredients: [line({ variant: { kind: 'remove' } })] })],
    ['a déjà des étapes de variante', recipe({ adaptedSteps: ['Cuisez moins.'] })],
    ['a changé de quantité', recipe({ ingredients: [line({ quantity: 90 })] })],
    ['a un ingrédient de plus', recipe({ ingredients: [line(), line()] })],
  ])('laisse telle quelle une recette qui %s', (_, known) => {
    expect(proposal.appliedTo(known)).toBeNull();
  });

  it('reconnaît un ingrédient rattaché depuis au catalogue', () => {
    expect(proposal.appliedTo(recipe({ ingredients: [line({ ingredientId: 'autre' })] }))).not.toBeNull();
  });
});

describe('fichier de variantes', () => {
  const file = (recipes: unknown[]) =>
    parseRecipeFile(
      JSON.stringify({ format: 'mes-recettes-variantes', version: 1, author: 'Claude AI', recipes }),
      kitchenLanguage,
    );

  it('se lit avec son auteur', () => {
    expect(file([content])).toEqual({ ok: true, value: { author: 'Claude AI', proposals: [content] } });
  });

  it.each([
    ['vide', []],
    ['sans ingrédients', [{ id: 'x' }]],
    [
      'avec un écart hors de la liste',
      [{ ...content, changes: [{ index: 4, variant: { kind: 'remove' } }] }],
    ],
  ])('est refusé %s', (_, recipes) => {
    expect(file(recipes)).toMatchObject({ ok: false, error: { code: 'import-not-recognized' } });
  });
});
