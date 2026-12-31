import type { RecipeForm } from '@/core/domain/recipe-form/model';
import type { ImportReport } from '@/core/domain/recipe-transfer/interface';
import type { Result } from '@/core/shared/errors';

export interface BaseUseCasesInterface {
  add(recipeId: string): Promise<Result<void>>;
  save(form: RecipeForm, recipeId: string): Promise<Result<void>>;
  withdraw(recipeId: string): Promise<Result<void>>;
  importFile(text: string, onProgress: (done: number, total: number) => void): Promise<Result<ImportReport>>;
}
