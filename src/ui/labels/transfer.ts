import type { ImportReport } from '@/core/domain/recipe-transfer/interface';
import { t } from '@/ui/locales/t';

/** Bilan d'un import : seulement ce qui s'est produit. */
export const importedLabel = ({ added, updated, skipped, unshared }: ImportReport): string => {
  const results = [
    added > 0 && t('household.import.added', { count: added }),
    updated > 0 && t('household.import.updated', { count: updated }),
    skipped > 0 && t('household.import.skipped', { count: skipped }),
  ]
    .filter(Boolean)
    .join(', ');
  return unshared > 0
    ? t('household.import.reportWithUnshared', {
        results,
        unshared: t('household.friends.unshared', { count: unshared }),
      })
    : t('household.import.report', { results });
};
