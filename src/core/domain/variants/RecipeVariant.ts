import type { Ingredient } from '@/core/domain/ingredients/model';
import type { IngredientLine, Recipe } from '@/core/domain/recipe/model';
import type { RecipeVariantInterface, VariantRow } from './interface';

export class RecipeVariant implements RecipeVariantInterface {
  readonly #lines: IngredientLine[];

  constructor({ ingredients }: Pick<Recipe, 'ingredients'>) {
    this.#lines = ingredients;
  }

  get used(): IngredientLine[] {
    return this.#lines.flatMap((line) => this.#usedFor(line));
  }

  get rows(): VariantRow[] {
    return this.#lines.flatMap((line) => this.#rowsFor(line));
  }

  #usedFor(line: IngredientLine): IngredientLine[] {
    switch (line.variant?.kind) {
      case 'remove':
        return [];
      case 'replace':
        return line.variant.by.map((ingredient) => this.#replacement(line, ingredient));
      default:
        return [{ ...line, variant: null }];
    }
  }

  #rowsFor(line: IngredientLine): VariantRow[] {
    switch (line.variant?.kind) {
      case 'remove':
        return [{ kind: 'removed', line }];
      case 'add':
        return [{ kind: 'new', line }];
      case 'unclear':
        return [{ kind: 'unclear', line, text: line.variant.text }];
      case 'replace':
        return this.#replacedRows(line, line.variant.by);
      default:
        return [{ kind: 'plain', line }];
    }
  }

  #replacedRows(line: IngredientLine, by: Ingredient[]): VariantRow[] {
    const replacements = by.map((ingredient) => this.#replacement(line, ingredient));
    const [first, ...others] = replacements;
    if (first && others.length === 0 && first.ingredientId === line.ingredientId) {
      return [{ kind: 'changed', line: first, original: line }];
    }
    return [
      { kind: 'replaced', line },
      ...replacements.map((replacement): VariantRow => ({ kind: 'new', line: replacement })),
    ];
  }

  #replacement(line: IngredientLine, ingredient: Ingredient): IngredientLine {
    return { ...ingredient, group: line.group, variant: null };
  }
}
