import { useMemo } from 'react';
import type { ShoppingList } from '@/core/courses/model';
import { buildShoppingList } from '@/core/courses/shoppingList';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useLanguage } from '@/hooks/app/useLanguage';

export const useShoppingList = (): ShoppingList => {
  const { recipes, shopping } = useKitchen();
  const language = useLanguage();
  return useMemo(() => buildShoppingList({ recipes, language, ...shopping }), [recipes, language, shopping]);
};
