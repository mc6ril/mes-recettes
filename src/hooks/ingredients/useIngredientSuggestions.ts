import { useMemo } from 'react';
import type { CatalogueIngredient } from '@/core/ingredients/model';
import { useLanguage } from '@/hooks/app/useLanguage';

const SUGGESTIONS = 6;

/** Ingrédients du catalogue à proposer pendant la saisie. */
export const useIngredientSuggestions = (text: string): CatalogueIngredient[] => {
  const { catalogue } = useLanguage();
  return useMemo(() => catalogue.search(text, SUGGESTIONS), [catalogue, text]);
};
