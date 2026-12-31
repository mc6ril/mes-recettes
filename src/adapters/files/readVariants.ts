import { filled, listOf, number, oneOf, shape, text } from '@/adapters/recipes/checks';
import { isIngredient, isVariant } from '@/adapters/recipes/ingredientChecks';
import type { ProposalContent, VariantFile } from '@/core/domain/recipe-transfer/interface';
import { fail, ok, type Result } from '@/core/shared/errors';

const VARIANTS_FORMAT = 'mes-recettes-variantes';

const VARIANTS_VERSION = 1;

const hasContent = shape({
  id: filled,
  ingredients: listOf(isIngredient),
  changes: listOf(shape({ index: number, variant: isVariant })),
  added: listOf(isIngredient),
  steps: listOf(text),
});

const isContent = (value: unknown): value is ProposalContent => hasContent(value);

const isProposal = (value: unknown): value is ProposalContent => {
  return isContent(value) && value.changes.every(({ index }) => value.ingredients[index] !== undefined);
};

type VariantDocument = { version: unknown; author: string; recipes: unknown };

export const isVariantFile = (value: unknown): value is VariantDocument =>
  shape({ format: oneOf(VARIANTS_FORMAT), author: filled })(value);

export const readVariants = ({ version, author, recipes }: VariantDocument): Result<VariantFile> => {
  if (typeof version === 'number' && version > VARIANTS_VERSION) {
    return fail('import-too-recent');
  }
  return Array.isArray(recipes) && recipes.length > 0 && recipes.every(isProposal)
    ? ok({ author, proposals: recipes })
    : fail('import-not-recognized');
};
