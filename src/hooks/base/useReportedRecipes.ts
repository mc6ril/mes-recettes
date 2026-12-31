import { useCallback, useEffect, useState } from 'react';
import type { PublicRecipe } from '@/core/domain/sharing/interface';
import type { Result } from '@/core/shared/errors';
import { useContainer } from '@/hooks/app/useContainer';
import { useReport } from '@/hooks/app/useReport';
import { t } from '@/ui/locales/t';

export const useReportedRecipes = () => {
  const { publicSharing } = useContainer();
  const report = useReport();
  const [reported, setReported] = useState<PublicRecipe[]>([]);

  useEffect(() => {
    let current = true;
    void publicSharing.reported().then((result) => {
      if (current && report(result) && result.ok) {
        setReported(result.value);
      }
    });
    return () => {
      current = false;
    };
  }, [publicSharing, report]);

  const settle = useCallback(
    async ({ token }: PublicRecipe, action: Promise<Result<void>>, success: string) => {
      if (report(await action, success)) {
        setReported((before) => before.filter((shared) => shared.token !== token));
      }
    },
    [report],
  );

  return {
    reported,
    keep: (shared: PublicRecipe) =>
      settle(shared, publicSharing.dismiss(shared.token), t('reportedRecipes.kept')),
    withdraw: (shared: PublicRecipe) =>
      settle(shared, publicSharing.moderate(shared), t('reportedRecipes.withdrawn')),
  };
};
