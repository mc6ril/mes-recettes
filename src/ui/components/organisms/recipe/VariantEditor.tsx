import { Plus, X } from 'lucide-react';
import { spliced } from '@/core/shared/list';
import {
  type IngredientEntry,
  type IngredientRow,
  newEntry,
  type VariantForm,
} from '@/core/use-cases/recipe/form/model';
import { parseEntry } from '@/core/use-cases/recipe/form/parseIngredients';
import { useLanguage } from '@/hooks/app/useLanguage';
import Button from '@/ui/components/atoms/action/Button';
import IconButton from '@/ui/components/atoms/action/IconButton';
import Segmented from '@/ui/components/atoms/action/Segmented';
import Callout from '@/ui/components/atoms/display/Callout';
import Text from '@/ui/components/atoms/text/Text';
import { t } from '@/ui/locales/t';

import IngredientEntryInput from './IngredientEntryInput';

const choices = (): { value: VariantForm['kind']; label: string }[] => [
  { value: 'replace', label: t('ingredientForm.variantReplace') },
  { value: 'remove', label: t('ingredientForm.variantRemove') },
  { value: 'add', label: t('ingredientForm.variantAdd') },
];
type VariantEditorProps = { row: IngredientRow; position: number; onChange: (variant: VariantForm) => void };

const VariantEditor = ({ row, position, onChange }: VariantEditorProps) => {
  const { quantity, unit, name, known, variant } = row;
  const original = parseEntry({ quantity, unit, name, known }, useLanguage());
  const by = variant.kind === 'replace' ? variant.by : [];
  const setBy = (entries: IngredientEntry[]) => onChange({ kind: 'replace', by: entries });

  const choose = (kind: VariantForm['kind']) => {
    if (kind === 'replace') {
      setBy([{ quantity, unit, name, known }]);
    } else if (kind === 'remove' || kind === 'add') {
      onChange({ kind });
    }
  };

  return (
    <Callout tone="variant" className="flex flex-col gap-4 p-4">
      {variant.kind === 'unclear' && (
        <Text variant="caption" tone="inherit">
          {t('ingredientForm.variantUnclear', { text: variant.text })}
        </Text>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Segmented
          label={t('ingredientForm.variantAt', { position })}
          value={variant.kind}
          onChange={choose}
          options={choices()}
        />
        <Button variant="ghost" onClick={() => onChange({ kind: 'none' })}>
          {t('ingredientForm.cancelVariant')}
        </Button>
      </div>
      {variant.kind === 'add' && (
        <Text variant="caption" tone="inherit">
          {t('ingredientForm.variantAddHint')}
        </Text>
      )}
      {by.map((entry, index) => (
        <div key={index} className="flex items-start gap-1">
          <IngredientEntryInput
            label={t('ingredientForm.replacementAt', { index: index + 1, position })}
            amountLabel={t('ingredientForm.replacementAmountAt', { index: index + 1, position })}
            unitLabel={t('ingredientForm.replacementUnitAt', { index: index + 1, position })}
            value={entry}
            onChange={(fields) => setBy(spliced(by, index, 1, { ...entry, ...fields }))}
            onEnter={() => setBy(spliced(by, index + 1, 0, newEntry()))}
            catalogueExcept={original?.ingredientId ?? ''}
          />
          {by.length > 1 && (
            <IconButton
              icon={X}
              label={t('ingredientForm.removeReplacementAt', { index: index + 1, position })}
              onClick={() => setBy(spliced(by, index, 1))}
            />
          )}
        </div>
      ))}
      {variant.kind === 'replace' && (
        <Button variant="ghost" icon={Plus} className="self-start" onClick={() => setBy([...by, newEntry()])}>
          {t('ingredientForm.addReplacement')}
        </Button>
      )}
    </Callout>
  );
};

export default VariantEditor;
