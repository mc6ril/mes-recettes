import { useId, useState } from 'react';
import type { EntryFields } from '@/core/use-cases/recipe/form/interface';
import type { IngredientEntry } from '@/core/use-cases/recipe/form/model';
import { useIngredientEntry } from '@/hooks/ingredients/useIngredientEntry';
import { Input, Select } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';
import { unitOptions } from '@/ui/labels/quantity';
import { t } from '@/ui/locales/t';

type IngredientEntryInputProps = {
  id?: string;
  label: string;
  amountLabel: string;
  unitLabel: string;
  value: IngredientEntry;
  onChange: (fields: EntryFields) => void;
  onEnter?: () => void;
  onPasteLines?: (lines: string[]) => void;
  /** Ingrédient accepté même s'il n'est pas dans le catalogue ; absent : tout est accepté. */
  catalogueExcept?: string;
};

const IngredientEntryInput = ({
  id,
  label,
  amountLabel,
  unitLabel,
  value,
  onChange,
  onEnter,
  onPasteLines,
  catalogueExcept,
}: IngredientEntryInputProps) => {
  const entry = useIngredientEntry({ entry: value, onChange });
  const [left, setLeft] = useState(false);
  const listId = useId();
  const hintId = useId();
  const unknown = left && entry.ingredientId !== null && !entry.known;
  const refused = unknown && catalogueExcept !== undefined && entry.ingredientId !== catalogueExcept;

  return (
    <div className="@container flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="entry-columns">
        <Input
          label={amountLabel}
          value={value.quantity}
          onChange={entry.setQuantity}
          onBlur={entry.tidy}
          placeholder={value.name ? undefined : t('ingredientForm.amountPlaceholder')}
          autoComplete="off"
          enterKeyHint="next"
          onEnter={onEnter}
        />
        <Select
          label={unitLabel}
          value={value.unit ?? ''}
          onChange={entry.setUnit}
          options={unitOptions([value.unit, value.known?.unit ?? null])}
        />
        <Input
          id={id}
          label={label}
          value={value.name}
          onChange={(name) => {
            setLeft(false);
            entry.setName(name);
          }}
          onBlur={() => {
            setLeft(true);
            entry.tidy();
          }}
          onEnter={onEnter}
          onPasteLines={onPasteLines}
          placeholder={t('ingredientForm.namePlaceholder')}
          list={listId}
          className="entry-name"
          autoComplete="off"
          enterKeyHint="next"
          invalid={refused}
          describedBy={hintId}
        />
      </div>
      <datalist id={listId}>
        {entry.suggestions.map((suggestion) => (
          <option key={suggestion} value={suggestion} />
        ))}
      </datalist>
      <div id={hintId} className="empty:hidden">
        {unknown && (
          <Text variant="caption" tone={refused ? 'danger' : 'note'}>
            {refused ? t('ingredientForm.refused') : t('ingredientForm.unknown')}
          </Text>
        )}
      </div>
    </div>
  );
};

export default IngredientEntryInput;
