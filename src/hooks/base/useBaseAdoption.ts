import { useMemo, useState } from 'react';
import { BaseAdoption } from '@/core/domain/base/BaseAdoption';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useFormAction } from '@/hooks/auth/useAuth';

export const useBaseAdoption = () => {
  const { recipes: useCases } = useContainer();
  const { recipes, base, ownIds } = useKitchen();
  const { pending, error, run } = useFormAction();
  const [adopted, setAdopted] = useState<number | null>(null);
  const count = useMemo(
    () => new BaseAdoption({ recipes, base, ownIds }).recipes.length,
    [recipes, base, ownIds],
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
