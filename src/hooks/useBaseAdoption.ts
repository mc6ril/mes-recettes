import { useMemo, useState } from 'react';
import { BaseAdoption } from '@/core/base/BaseAdoption';
import { useFormAction } from './useAuth';
import { useContainer } from './useContainer';
import { useKitchen } from './useKitchen';

export const useBaseAdoption = () => {
  const { recipes: useCases } = useContainer();
  const { recipes, base, ownIds, hiddenIds } = useKitchen();
  const { pending, error, run } = useFormAction();
  const [adopted, setAdopted] = useState<number | null>(null);
  const count = useMemo(
    () => new BaseAdoption({ recipes, base, ownIds, hiddenIds }).recipes.length,
    [recipes, base, ownIds, hiddenIds],
  );
  const adopt = () =>
    void run(async () => {
      const result = await useCases.adoptBase();
      if (result.ok) {
        setAdopted(result.value);
      }
      return result;
    });
  return { count, adopted, pending, error, adopt };
};
