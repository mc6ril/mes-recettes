import type { NutritionSummary } from '@/core/domain/nutrition/interface';
import Text from '@/ui/components/atoms/text/Text';
import CiqualSource from '@/ui/components/molecules/nutrition/CiqualSource';
import { energyLabel, gramsLabel, incompleteLabel, MACROS, namesLabel } from '@/ui/labels/nutrition';
import { t } from '@/ui/locales/t';
import DishBenchmarkList from './DishBenchmarkList';

type NutritionDetailProps = { summary: NutritionSummary; servingsUnit: string };

const NutritionDetail = ({ summary, servingsUnit }: NutritionDetailProps) => {
  if (summary.status === 'incomplete') {
    return <Text>{incompleteLabel(summary.missing)}</Text>;
  }
  const { shares, grams, estimated, missing, unclear, source, benchmarks } = summary;
  return (
    <div className="flex flex-col gap-4">
      <Text variant="value">{energyLabel(summary, servingsUnit)}</Text>
      <dl className="border-t">
        {MACROS.map(({ key }) => (
          <div key={key} className="grid grid-cols-[minmax(0,1fr)_4rem_4rem] border-b py-2.5">
            <Text as="dt">{t(`nutrition.macros.${key}`)}</Text>
            <Text as="dd" variant="value" className="text-right">
              {t('nutrition.share', { share: shares[key] })}
            </Text>
            <Text as="dd" variant="muted" className="text-right">
              {gramsLabel(grams[key])}
            </Text>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-1">
        <Text variant="caption">{t('nutrition.sharesHint')}</Text>
        {estimated.length > 0 && (
          <Text variant="caption">{t('nutrition.estimated', { names: namesLabel(estimated) })}</Text>
        )}
        {missing.length > 0 && (
          <Text variant="caption">{t('nutrition.missing', { names: namesLabel(missing) })}</Text>
        )}
        {unclear.length > 0 && (
          <Text variant="caption">{t('nutrition.unclear', { names: namesLabel(unclear) })}</Text>
        )}
      </div>
      {benchmarks.length > 0 && <DishBenchmarkList benchmarks={benchmarks} />}
      {source === 'sheet' ? <Text variant="caption">{t('nutrition.sheetSource')}</Text> : <CiqualSource />}
    </div>
  );
};

export default NutritionDetail;
