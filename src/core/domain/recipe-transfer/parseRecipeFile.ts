import type { KitchenLanguage } from '@/core/domain/language/interface';
import { RecipeUpgrade } from '@/core/domain/recipe-storage/RecipeUpgrade';
import { fail, ok, type Result } from '@/core/shared/errors';
import { parseJson } from '@/core/shared/json';
import type { RecipeFile, VariantFile } from './interface';
import { isExport, readExport } from './readExport';
import { isVariantFile, readVariants } from './readVariants';
import { isSourceRecipe, toStoredRecipe } from './sourceRecipe';

/** Tout ou rien : une seule fiche illisible refuse le fichier. */
export const parseRecipeFile = (
  text: string,
  language: KitchenLanguage,
): Result<RecipeFile | VariantFile> => {
  const parsed = parseJson(text);
  if (!parsed.ok) {
    return parsed;
  }
  const { value } = parsed;
  if (isVariantFile(value)) {
    return readVariants(value);
  }
  if (isExport(value)) {
    const recipes = readExport(value, language);
    return recipes.ok ? ok({ complete: true, recipes: recipes.value }) : recipes;
  }
  return Array.isArray(value) && value.length > 0 && value.every(isSourceRecipe)
    ? ok({
        complete: false,
        recipes: value.map((source) => new RecipeUpgrade(toStoredRecipe(source, language), language).recipe),
      })
    : fail('import-not-recognized');
};
