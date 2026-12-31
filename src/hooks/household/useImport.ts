import { useState } from 'react';
import type { ImportReport } from '@/core/domain/recipe-transfer/interface';
import { useContainer } from '@/hooks/app/useContainer';
import { useFormAction } from '@/hooks/auth/useAuth';

type Progress = { done: number; total: number };

/** Import d'un fichier de recettes : avancement, puis bilan. */
export type ImportTarget = 'household' | 'base';

export const useImport = (target: ImportTarget) => {
  const { files, recipeTransfer, base } = useContainer();
  const { pending, error, run } = useFormAction();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [report, setReport] = useState<ImportReport | null>(null);

  const importFile = (file: File, replace: boolean) => {
    setReport(null);
    setProgress(null);
    void run(async () => {
      const text = await files.read(file);
      if (!text.ok) {
        return text;
      }
      const advance = (done: number, total: number) => setProgress({ done, total });
      const imported =
        target === 'base'
          ? await base.importFile(text.value, advance)
          : await recipeTransfer.importFile(text.value, { replace }, advance);
      if (imported.ok) {
        setReport(imported.value);
      }
      return imported;
    });
  };

  return { pending, error, progress, report, importFile };
};
