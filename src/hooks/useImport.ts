import { useState } from 'react';
import type { ImportReport } from '@/core/usecases/recipes';
import { useFormAction } from './useAuth';
import { useContainer } from './useContainer';

type Progress = { done: number; total: number };

/** Import d'un fichier de recettes : avancement, puis bilan. */
export const useImport = () => {
  const { files, recipes } = useContainer();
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
      const imported = await recipes.importFile(text.value, { replace }, (done, total) =>
        setProgress({ done, total }),
      );
      if (imported.ok) {
        setReport(imported.value);
      }
      return imported;
    });
  };

  return { pending, error, progress, report, importFile };
};
