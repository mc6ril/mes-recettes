import { useMemo, useState } from 'react';
import { IngredientFields } from '@/core/recettes/IngredientFields';
import { IngredientText } from '@/core/recettes/IngredientText';
import type { EntryFields } from '@/core/recettes/interface';
import { useLanguage } from '@/hooks/app/useLanguage';

type IngredientEntryProps = { text: string; onChange: (text: string) => void };

export const useIngredientEntry = ({ text, onChange }: IngredientEntryProps) => {
  const language = useLanguage();
  const [entry, setEntry] = useState(() => ({ text, fields: new IngredientText(text, language).fields }));
  const current = entry.text === text ? entry : { text, fields: new IngredientText(text, language).fields };
  if (current !== entry) {
    setEntry(current);
  }
  const { fields } = current;

  const change = (next: EntryFields) => {
    const joined = new IngredientFields(next, language).text;
    setEntry({ text: joined, fields: next });
    onChange(joined);
  };

  const tidy = () => {
    const { tidied } = new IngredientFields(fields, language);
    if (tidied !== fields) {
      change(tidied);
    }
  };

  const { ingredient, known } = useMemo(() => new IngredientText(text, language), [text, language]);
  const suggestions = useMemo(
    () => new IngredientText(fields.name, language).suggestions,
    [fields.name, language],
  );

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
