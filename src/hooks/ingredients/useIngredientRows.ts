import { useMemo } from 'react';
import type { Recipe } from '@/core/domain/recipe/model';
import type { VariantRow } from '@/core/domain/variants/interface';
import { RecipeVariant } from '@/core/domain/variants/RecipeVariant';

type IngredientGroup = { name: string | null; rows: VariantRow[] };

export const useIngredientRows = (recipe: Recipe): { groups: IngredientGroup[]; hasVariant: boolean } =>
  useMemo(() => {
    const { rows } = new RecipeVariant(recipe);
    const groups: IngredientGroup[] = [];
    for (const row of rows) {
      const last = groups.at(-1);
      if (last?.name === row.line.group) {
        last.rows.push(row);
      } else {
        groups.push({ name: row.line.group, rows: [row] });
      }
    }
    return { groups, hasVariant: rows.some(({ kind }) => kind !== 'plain') };
  }, [recipe]);
