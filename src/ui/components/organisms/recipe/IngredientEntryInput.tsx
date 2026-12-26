import { useId, useState } from 'react';
import { useIngredientEntry } from '@/hooks/ingredients/useIngredientEntry';
import { Input } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';
import { t } from '@/ui/locales/t';

type IngredientEntryInputProps = {
  id?: string;
  label: string;
  amountLabel: string;
  value: string;
  onChange: (value: string) => void;
  onEnter?: () => void;
  onPasteLines?: (lines: string[]) => void;
  /** Ingrédient accepté même s'il n'est pas dans le catalogue ; absent : tout est accepté. */
  catalogueExcept?: string;
};

const IngredientEntryInput = ({
  id,
  label,
  amountLabel,
  value,
  onChange,
  onEnter,
  onPasteLines,
  catalogueExcept,
}: IngredientEntryInputProps) => {
  const entry = useIngredientEntry({ text: value, onChange });
  const [left, setLeft] = useState(false);
  const listId = useId();
  const hintId = useId();
  const unknown = left && entry.ingredientId !== null && !entry.known;
  const refused = unknown && catalogueExcept !== undefined && entry.ingredientId !== catalogueExcept;

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="entry-columns">
        <Input
          label={amountLabel}
          value={entry.amount}
          onChange={entry.setAmount}
          placeholder={entry.name ? undefined : t('ingredientForm.amountPlaceholder')}
          autoComplete="off"
          enterKeyHint="next"
          onEnter={onEnter}
        />
        <Input
          id={id}
          label={label}
          value={entry.name}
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
