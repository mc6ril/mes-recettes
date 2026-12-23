import type { Recipe } from './model';

export const EXPORT_FORMAT = 'mes-recettes';
export const EXPORT_VERSION = 1;

/** Sauvegarde complète, que l'import relit telle quelle. */
export const exportRecipes = (recipes: Recipe[], now: Date): string =>
  JSON.stringify(
    {
      format: EXPORT_FORMAT,
      version: EXPORT_VERSION,
      exportedAt: now.toISOString(),
      recipes: [...recipes].sort((a, b) => a.title.localeCompare(b.title, 'fr')),
    },
    null,
    1,
  );
