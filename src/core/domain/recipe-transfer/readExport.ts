import type { KitchenLanguage } from '@/core/domain/language/interface';
import type { Recipe } from '@/core/domain/recipe/model';
import { RecipeUpgrade } from '@/core/domain/recipe-storage/RecipeUpgrade';
import { isStoredRecipe } from '@/core/domain/recipe-storage/storedRecipe';
import { oneOf, shape } from '@/core/shared/checks';
import { fail, ok, type Result } from '@/core/shared/errors';
import { EXPORT_FORMAT, EXPORT_VERSION } from './exportRecipes';

export const isExport = (value: unknown): value is { version: unknown; recipes: unknown } =>
  shape({ format: oneOf(EXPORT_FORMAT) })(value);

/** Tout ou rien, comme les fiches Word. */
export const readExport = (
  { version, recipes }: { version: unknown; recipes: unknown },
  language: KitchenLanguage,
): Result<Recipe[]> => {
  if (typeof version === 'number' && version > EXPORT_VERSION) {
    return fail('import-too-recent');
  }
  return Array.isArray(recipes) && recipes.length > 0 && recipes.every(isStoredRecipe)
    ? ok(recipes.map((stored) => new RecipeUpgrade(stored, language).recipe))
    : fail('import-not-recognized');
};
