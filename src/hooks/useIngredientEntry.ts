import { useMemo, useState } from 'react';
import { IngredientFields } from '@/core/recettes/IngredientFields';
import { IngredientText } from '@/core/recettes/IngredientText';
import type { EntryFields } from '@/core/recettes/interface';

type IngredientEntryProps = { text: string; onChange: (text: string) => void };

export const useIngredientEntry = ({ text, onChange }: IngredientEntryProps) => {
  const [entry, setEntry] = useState(() => ({ text, fields: new IngredientText(text).fields }));
  const current = entry.text === text ? entry : { text, fields: new IngredientText(text).fields };
  if (current !== entry) {
    setEntry(current);
  }
  const { fields } = current;

  const change = (next: EntryFields) => {
    const joined = new IngredientFields(next).text;
    setEntry({ text: joined, fields: next });
    onChange(joined);
  };

  const tidy = () => {
    const { tidied } = new IngredientFields(fields);
    if (tidied !== fields) {
      change(tidied);
    }
  };

  const { ingredient, known } = useMemo(() => new IngredientText(text), [text]);
  const suggestions = useMemo(() => new IngredientText(fields.name).suggestions, [fields.name]);

  return {
    amount: fields.amount,
    name: fields.name,
    ingredientId: fields.name.trim() ? (ingredient?.ingredientId ?? null) : null,
    known,
    suggestions,
    setAmount: (amount: string) => change({ ...fields, amount }),
    setName: (name: string) => change({ ...fields, name }),
    tidy,
  };
};
