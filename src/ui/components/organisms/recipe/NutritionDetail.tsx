import type { NutritionSummary } from '@/core/nutrition/interface';
import Text from '@/ui/components/atoms/text/Text';
import CiqualSource from '@/ui/components/molecules/nutrition/CiqualSource';
import { energyLabel, gramsLabel, MACRO_LABELS, namesLabel } from '@/ui/labels/nutrition';
import DishBenchmarkList from './DishBenchmarkList';

type NutritionDetailProps = { summary: NutritionSummary; servingsUnit: string };

const NutritionDetail = ({ summary, servingsUnit }: NutritionDetailProps) => {
  if (summary.status === 'incomplete') {
    return (
      <Text>
        Trop d’ingrédients sans quantité ou inconnus pour donner un total
        {summary.missing.length > 0 && ` : ${namesLabel(summary.missing)}`}.
      </Text>
    );
  }
  const { shares, grams, estimated, missing, unclear, source, benchmarks } = summary;
  return (
    <div className="flex flex-col gap-4">
      <Text variant="value">{energyLabel(summary, servingsUnit)}</Text>
      <dl className="border-t">
        {MACRO_LABELS.map(({ key, label }) => (
          <div key={key} className="grid grid-cols-[minmax(0,1fr)_4rem_4rem] border-b py-2.5">
            <Text as="dt">{label}</Text>
            <Text as="dd" variant="value" className="text-right">
              {shares[key]} %
            </Text>
            <Text as="dd" variant="muted" className="text-right">
              {gramsLabel(grams[key])}
            </Text>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-1">
        <Text variant="caption">Les pourcentages sont des parts des calories, pas du poids.</Text>
        {estimated.length > 0 && <Text variant="caption">Dose supposée : {namesLabel(estimated)}.</Text>}
        {missing.length > 0 && <Text variant="caption">Non compté : {namesLabel(missing)}.</Text>}
        {unclear.length > 0 && (
          <Text variant="caption">
            Variante à préciser, comptée comme l’original : {namesLabel(unclear)}.
          </Text>
        )}
      </div>
      {benchmarks.length > 0 && <DishBenchmarkList benchmarks={benchmarks} />}
      {source === 'sheet' ? (
        <Text variant="caption">Source : apports notés sur la fiche.</Text>
      ) : (
        <CiqualSource />
      )}
    </div>
  );
};

export default NutritionDetail;
