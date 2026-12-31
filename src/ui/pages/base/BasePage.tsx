import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { Recipe } from '@/core/domain/recipe/model';
import { useBaseShelf } from '@/hooks/base/useBaseShelf';
import { useBrowse } from '@/hooks/recipes/useBrowse';
import Button from '@/ui/components/atoms/action/Button';
import { SearchInput } from '@/ui/components/atoms/form/fields';
import BackLink from '@/ui/components/atoms/link/BackLink';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import ConfirmDialog from '@/ui/components/molecules/dialog/ConfirmDialog';
import BaseCandidatesDialog from '@/ui/components/organisms/base/BaseCandidatesDialog';
import BaseRecipeRow from '@/ui/components/organisms/base/BaseRecipeRow';
import ReportedPanel from '@/ui/components/organisms/base/ReportedPanel';
import ImportPanel from '@/ui/components/organisms/household/ImportPanel';
import Panel from '@/ui/components/organisms/household/Panel';
import { foundLabel, withdrawalLabel } from '@/ui/labels/recipe';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const BasePage = () => {
  const { baseText, setBaseText } = useBrowse();
  const { total, visible, isOwned, withdraw } = useBaseShelf(baseText);
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [withdrawing, setWithdrawing] = useState<Recipe | null>(null);

  return (
    <div className="flex flex-col gap-8">
      <BackLink to={paths.book} className="self-start">
        {t('household.tabs.book')}
      </BackLink>
      <div className="flex flex-col gap-2">
        <Title level={1} size="hero">
          {t('commonBook.title')}
        </Title>
        <Text>{t('commonBook.text')}</Text>
      </div>
      <div>
        <Panel title={t('commonBook.addTitle')} text={t('commonBook.addText')}>
          <Button icon={Plus} onClick={() => setAdding(true)}>
            {t('commonBook.addFromHousehold')}
          </Button>
          <ImportPanel target="base" />
          <Text variant="caption">{t('commonBook.importHint')}</Text>
        </Panel>
      </div>
      <ReportedPanel />
      <section aria-label={t('commonBook.listLabel')} className="flex flex-col gap-4">
        <SearchInput
          value={baseText}
          onChange={setBaseText}
          label={t('commonBook.search')}
          placeholder={t('commonBook.searchPlaceholder')}
        />
        <Text variant="muted" live>
          {foundLabel(visible.length, total)}
        </Text>
        {visible.length > 0 && (
          <ul className="border-t">
            {visible.map((recipe) => (
              <BaseRecipeRow key={recipe.id} title={recipe.title} category={recipe.category}>
                <Button
                  variant="ghost"
                  icon={Pencil}
                  compact
                  label={t('commonBook.editOne', { title: recipe.title })}
                  onClick={() => navigate(paths.editBase(recipe.id))}
                >
                  {t('common.edit')}
                </Button>
                <Button
                  variant="ghost"
                  icon={Trash2}
                  compact
                  label={t('commonBook.removeOne', { title: recipe.title })}
                  onClick={() => setWithdrawing(recipe)}
                >
                  {t('common.remove')}
                </Button>
              </BaseRecipeRow>
            ))}
          </ul>
        )}
      </section>
      <BaseCandidatesDialog open={adding} onClose={() => setAdding(false)} />
      <ConfirmDialog
        open={withdrawing !== null}
        title={t('commonBook.removeTitle')}
        message={withdrawing ? withdrawalLabel(withdrawing.title, isOwned(withdrawing.id)) : ''}
        confirmLabel={t('commonBook.removeConfirm')}
        onConfirm={() => withdrawing && void withdraw(withdrawing.id)}
        onClose={() => setWithdrawing(null)}
      />
    </div>
  );
};

export default BasePage;
