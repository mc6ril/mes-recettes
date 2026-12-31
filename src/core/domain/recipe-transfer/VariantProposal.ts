import type { Ingredient } from '@/core/domain/ingredients/model';
import type { IngredientLine, Recipe } from '@/core/domain/recipe/model';
import type { ProposalContent, VariantProposalInterface } from './interface';

export class VariantProposal implements VariantProposalInterface {
  readonly #content: ProposalContent;

  constructor(content: ProposalContent) {
    this.#content = content;
  }

  appliedTo(recipe: Recipe): Recipe | null {
    if (!this.#isUntouched(recipe)) {
      return null;
    }
    const { changes, added, steps } = this.#content;
    const variants = new Map(changes.map(({ index, variant }) => [index, variant]));
    return {
      ...recipe,
      ingredients: [
        ...recipe.ingredients.map((line, index) => ({ ...line, variant: variants.get(index) ?? null })),
        ...added.map(
          (ingredient): IngredientLine => ({
            ...ingredient,
            group: null,
            variant: { kind: 'add' },
          }),
        ),
      ],
      adaptedSteps: steps,
    };
  }

  #isUntouched({ ingredients, adaptedSteps }: Recipe): boolean {
    const expected = this.#content.ingredients;
    return (
      adaptedSteps.length === 0 &&
      ingredients.length === expected.length &&
      ingredients.every((line, index) => line.variant === null && this.#matches(line, expected[index]))
    );
  }

  #matches(line: Ingredient, expected: Ingredient | undefined): boolean {
    return (
      line.name === expected?.name &&
      line.quantity === expected.quantity &&
      line.quantityMax === expected.quantityMax &&
      line.unit === expected.unit
    );
  }
}
