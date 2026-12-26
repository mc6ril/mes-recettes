import type { IngredientSheet } from '@/core/nutrition/interface';
import { capitalize } from '@/core/shared/text';
import Text from '@/ui/components/atoms/text/Text';
import { per100Label } from '@/ui/labels/nutrition';

const IngredientBookRow = ({ name, aisle, nutrition }: IngredientSheet) => (
  <li className="flex flex-col gap-0.5 border-b py-3">
    <div className="flex items-baseline justify-between gap-4">
      <Text as="span" variant="label">
        {capitalize(name)}
      </Text>
      <Text as="span" variant="caption">
        {aisle}
      </Text>
    </div>
    <Text>{nutrition ? per100Label(nutrition) : 'Apports inconnus'}</Text>
    {nutrition && (
      <Text variant="caption">
        {nutrition.ciqual ? `Ciqual : ${nutrition.ciqual.name}` : 'Estimation, absent de la table Ciqual'}
      </Text>
    )}
  </li>
);

export default IngredientBookRow;
