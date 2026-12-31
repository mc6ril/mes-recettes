import type { ImportReport } from '@/core/domain/recipe-transfer/interface';
import type { Result } from '@/core/shared/errors';

export interface RecipeTransferUseCasesInterface {
  importFile(
    text: string,
    options: { replace: boolean },
    onProgress: (done: number, total: number) => void,
  ): Promise<Result<ImportReport>>;
  exportFile(): Result<number>;
}
