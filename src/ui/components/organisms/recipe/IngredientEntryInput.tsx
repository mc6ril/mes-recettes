import { useId, useState } from 'react';
import { useIngredientText } from '@/hooks/useIngredientText';
import { Input } from '@/ui/components/atoms/fields';
import Text from '@/ui/components/atoms/Text';
import { entryHintLabel } from '@/ui/labels/recipe';

type IngredientEntryInputProps = {
  id?: string;
  label: string;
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
  value,
  onChange,
  onEnter,
  onPasteLines,
  catalogueExcept,
}: IngredientEntryInputProps) => {
  const { ingredient, aisle, known, suggestions } = useIngredientText(value);
  const [left, setLeft] = useState(false);
  const listId = useId();
  const hintId = useId();
  const refused =
    left &&
    catalogueExcept !== undefined &&
    ingredient !== null &&
    !known &&
    ingredient.ingredientId !== catalogueExcept;

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <Input
        id={id}
        label={label}
        value={value}
        onChange={onChange}
        onBlur={() => setLeft(true)}
        onEnter={onEnter}
        onPasteLines={onPasteLines}
        placeholder="150 g farine"
        list={listId}
        autoComplete="off"
        enterKeyHint="next"
        invalid={refused}
        describedBy={hintId}
      />
      <datalist id={listId}>
        {suggestions.map((suggestion) => (
          <option key={suggestion} value={suggestion} />
        ))}
      </datalist>
      <Text id={hintId} variant="caption" tone={refused ? 'danger' : undefined} className="px-1 empty:hidden">
        {refused ? 'Choisis un ingrédient de la liste proposée.' : entryHintLabel(ingredient, aisle)}
      </Text>
    </div>
  );
};

export default IngredientEntryInput;
