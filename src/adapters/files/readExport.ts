import { oneOf, shape } from '@/adapters/recipes/checks';
import type { RecipeReading } from '@/adapters/recipes/interface';
import { RecipeUpgrade } from '@/adapters/recipes/RecipeUpgrade';
import { isStoredRecipe } from '@/adapters/recipes/storedRecipe';
import type { Recipe } from '@/core/domain/recipe/model';
import { fail, ok, type Result } from '@/core/shared/errors';

export const EXPORT_FORMAT = 'mes-recettes';
export const EXPORT_VERSION = 2;

export const isExport = (value: unknown): value is { version: unknown; recipes: unknown } =>
  shape({ format: oneOf(EXPORT_FORMAT) })(value);

/** Tout ou rien, comme les fiches Word. */
export const readExport = (
  { version, recipes }: { version: unknown; recipes: unknown },
  reading: RecipeReading,
): Result<Recipe[]> => {
  if (typeof version === 'number' && version > EXPORT_VERSION) {
    return fail('import-too-recent');
  }
  return Array.isArray(recipes) && recipes.length > 0 && recipes.every(isStoredRecipe)
    ? ok(recipes.map((stored) => new RecipeUpgrade(stored, reading).recipe))
    : fail('import-not-recognized');
};
