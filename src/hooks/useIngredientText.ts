import { useMemo } from 'react';
import { aisleOf } from '@/core/ingredients/catalogue';
import { IngredientText } from '@/core/recettes/IngredientText';
import type { Ingredient } from '@/core/recettes/model';

type IngredientReading = {
  ingredient: Ingredient | null;
  aisle: string | null;
  known: boolean;
  suggestions: string[];
};

export const useIngredientText = (text: string): IngredientReading =>
  useMemo(() => {
    const { ingredient, known, suggestions } = new IngredientText(text);
    return { ingredient, known, suggestions, aisle: ingredient && aisleOf(ingredient.ingredientId) };
  }, [text]);
