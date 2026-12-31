import { useMemo } from 'react';
import { IngredientFields } from '@/core/use-cases/recipe/form/IngredientFields';
import { IngredientText } from '@/core/use-cases/recipe/form/IngredientText';
import type { EntryFields } from '@/core/use-cases/recipe/form/interface';
import type { IngredientEntry } from '@/core/use-cases/recipe/form/model';
import { useLanguage } from '@/hooks/app/useLanguage';

type IngredientEntryProps = { entry: IngredientEntry; onChange: (fields: EntryFields) => void };

export const useIngredientEntry = ({ entry, onChange }: IngredientEntryProps) => {
  const language = useLanguage();
  const { quantity, unit, name } = entry;

  const { ingredient, tidied } = useMemo(() => {
    const fields = new IngredientFields({ quantity, unit, name }, language);
    return { ingredient: fields.ingredient, tidied: fields.tidied };
  }, [quantity, unit, name, language]);
  const suggestions = useMemo(() => new IngredientText(name, language).suggestions, [name, language]);

  const change = (fields: Partial<EntryFields>) => onChange({ quantity, unit, name, ...fields });

  const tidy = () => {
    if (tidied.quantity !== quantity || tidied.unit !== unit || tidied.name !== name) {
      onChange(tidied);
    }
  };

  return {
    ingredientId: name.trim() ? (ingredient?.ingredientId ?? null) : null,
    known: ingredient !== null && language.catalogue.find(ingredient.name) !== null,
    suggestions,
    setQuantity: (text: string) => change({ quantity: text }),
    setUnit: (code: string) => change({ unit: code || null }),
    setName: (text: string) => change({ name: text }),
    tidy,
  };
};
