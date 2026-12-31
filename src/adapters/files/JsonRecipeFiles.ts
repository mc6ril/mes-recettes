import type { RecipeReading } from '@/adapters/recipes/interface';
import { parseJson } from '@/adapters/recipes/parseJson';
import { RecipeUpgrade } from '@/adapters/recipes/RecipeUpgrade';
import type { Recipe } from '@/core/domain/recipe/model';
import type { RecipeFile, RecipeFilesInterface, VariantFile } from '@/core/domain/recipe-transfer/interface';
import { fail, ok, type Result } from '@/core/shared/errors';
import { EXPORT_FORMAT, EXPORT_VERSION, isExport, readExport } from './readExport';
import { isVariantFile, readVariants } from './readVariants';
import { isSourceRecipe, toStoredRecipe } from './sourceRecipe';

export class JsonRecipeFiles implements RecipeFilesInterface {
  readonly #reading: RecipeReading;

  constructor(reading: RecipeReading) {
    this.#reading = reading;
  }

  read(text: string): Result<RecipeFile | VariantFile> {
    const parsed = parseJson(text);
    if (!parsed.ok) {
      return parsed;
    }
    const { value } = parsed;
    if (isVariantFile(value)) {
      return readVariants(value);
    }
    if (isExport(value)) {
      const recipes = readExport(value, this.#reading);
      return recipes.ok ? ok({ complete: true, recipes: recipes.value }) : recipes;
    }
    return Array.isArray(value) && value.length > 0 && value.every(isSourceRecipe)
      ? ok({
          complete: false,
          recipes: value.map(
            (source) => new RecipeUpgrade(toStoredRecipe(source, this.#reading), this.#reading).recipe,
          ),
        })
      : fail('import-not-recognized');
  }

  write(recipes: Recipe[], exportedAt: Date): string {
    return JSON.stringify(
      { format: EXPORT_FORMAT, version: EXPORT_VERSION, exportedAt: exportedAt.toISOString(), recipes },
      null,
      1,
    );
  }
}
