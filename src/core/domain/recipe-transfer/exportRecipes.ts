import type { Recipe } from '@/core/domain/recipe/model';
import type { TextOrder } from '@/core/shared/text';

export const EXPORT_FORMAT = 'mes-recettes';
export const EXPORT_VERSION = 2;

/** Sauvegarde complète, que l'import relit telle quelle. */
export const exportRecipes = (recipes: Recipe[], now: Date, compare: TextOrder): string =>
  JSON.stringify(
    {
      format: EXPORT_FORMAT,
      version: EXPORT_VERSION,
      exportedAt: now.toISOString(),
      recipes: [...recipes].sort((a, b) => compare(a.title, b.title)),
    },
    null,
    1,
  );
