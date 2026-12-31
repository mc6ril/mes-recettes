import { useState } from 'react';
import type { Recipe } from '@/core/domain/recipe/model';
import { useRecipeNutrition } from '@/hooks/nutrition/useNutrition';
import TextLink from '@/ui/components/atoms/link/TextLink';
import Phrase from '@/ui/components/atoms/text/Phrase';
import Text from '@/ui/components/atoms/text/Text';
import Modal from '@/ui/components/molecules/dialog/Modal';
import { cx } from '@/ui/design-system/cx';
import { energyLabel, isPartial, MACROS } from '@/ui/labels/nutrition';
import { t } from '@/ui/locales/t';
import NutritionDetail from './NutritionDetail';

const NutritionOverview = ({ recipe }: { recipe: Recipe }) => {
  const summary = useRecipeNutrition(recipe);
  const [open, setOpen] = useState(false);
  const ready = summary.status === 'ready';
  return (
    <section aria-label={t('nutrition.title')} className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <Text variant={ready ? 'value' : 'muted'}>
            {ready ? energyLabel(summary, recipe.servingsUnit) : t('nutrition.unavailable')}
          </Text>
          {isPartial(summary) && <Text variant="caption">{t('nutrition.partial')}</Text>}
        </div>
        <TextLink onClick={() => setOpen(true)} className="-my-2 shrink-0 py-2">
          <Phrase
            text={t('nutrition.detail')}
            tags={{
              hidden: (content) => (
                <Text as="span" hidden>
                  {content}
                </Text>
              ),
            }}
          />
        </TextLink>
      </div>
      {ready && (
        <>
          <div aria-hidden className="flex h-3 gap-0.5">
            {MACROS.filter(({ key }) => summary.shares[key] > 0).map(({ key, fill }) => (
              <div
                key={key}
                className={cx('first:rounded-l-sm last:rounded-r-sm', fill)}
                style={{ flexGrow: summary.shares[key], flexBasis: 0 }}
              />
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {MACROS.map(({ key, fill }) => (
              <li key={key} className="flex items-center gap-1.5">
                <div aria-hidden className={cx('size-2.5 shrink-0 rounded-xs', fill)} />
                <Text as="span" variant="caption">
                  {t(`nutrition.macros.${key}`)}{' '}
                  <Text as="strong" variant="strong">
                    {t('nutrition.share', { share: summary.shares[key] })}
                  </Text>
                </Text>
              </li>
            ))}
          </ul>
        </>
      )}
      <Modal open={open} title={t('nutrition.title')} onClose={() => setOpen(false)}>
        <NutritionDetail summary={summary} servingsUnit={recipe.servingsUnit} />
      </Modal>
    </section>
  );
};

export default NutritionOverview;
