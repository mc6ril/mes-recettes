import { Check, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { PublicRecipe } from '@/core/domain/sharing/interface';
import { useReportedRecipes } from '@/hooks/base/useReportedRecipes';
import Button from '@/ui/components/atoms/action/Button';
import TextLink from '@/ui/components/atoms/link/TextLink';
import ConfirmDialog from '@/ui/components/molecules/dialog/ConfirmDialog';
import Panel from '@/ui/components/organisms/household/Panel';
import { t } from '@/ui/locales/t';
import { linkTo, paths } from '@/ui/routing/paths';

const ReportedPanel = () => {
  const { reported, keep, withdraw } = useReportedRecipes();
  const [withdrawing, setWithdrawing] = useState<PublicRecipe | null>(null);
  return (
    reported.length > 0 && (
      <Panel title={t('reportedRecipes.title')} text={t('reportedRecipes.text')}>
        <ul className="w-full">
          {reported.map((shared) => (
            <li key={shared.token} className="flex items-center justify-between gap-3 border-b py-2">
              <TextLink href={linkTo(paths.shared(shared.token))} className="min-w-0 wrap-anywhere">
                {shared.recipe.title}
              </TextLink>
              <div className="flex shrink-0">
                <Button
                  variant="ghost"
                  icon={Check}
                  compact
                  label={t('reportedRecipes.keepOne', { title: shared.recipe.title })}
                  onClick={() => void keep(shared)}
                >
                  {t('reportedRecipes.keep')}
                </Button>
                <Button
                  variant="ghost"
                  icon={Trash2}
                  compact
                  label={t('reportedRecipes.withdrawOne', { title: shared.recipe.title })}
                  onClick={() => setWithdrawing(shared)}
                >
                  {t('common.remove')}
                </Button>
              </div>
            </li>
          ))}
        </ul>
        <ConfirmDialog
          open={withdrawing !== null}
          title={t('reportedRecipes.withdrawTitle')}
          message={t('reportedRecipes.withdrawText', { title: withdrawing?.recipe.title ?? '' })}
          confirmLabel={t('reportedRecipes.withdraw')}
          onConfirm={() => withdrawing && void withdraw(withdrawing)}
          onClose={() => setWithdrawing(null)}
        />
      </Panel>
    )
  );
};

export default ReportedPanel;
