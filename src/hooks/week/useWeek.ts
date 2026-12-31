import { useCallback, useMemo, useState } from 'react';
import type { PlannedRecipe, WeekShown, WeekSlot } from '@/core/domain/week/interface';
import { WeekPlan } from '@/core/domain/week/WeekPlan';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useLanguage } from '@/hooks/app/useLanguage';
import { useReport } from '@/hooks/app/useReport';
import { useToday } from '@/hooks/app/useToday';
import { placedLabel, withdrawnLabel } from '@/ui/labels/week';
import { t } from '@/ui/locales/t';

export const useWeek = () => {
  const { week: weekUseCases, recipes: recipeUseCases } = useContainer();
  const { week, weekError, recipes, shopping } = useKitchen();
  const { compare } = useLanguage();
  const today = useToday();
  const [shown, setShown] = useState<WeekShown>('current');
  const report = useReport();
  const plan = useMemo(() => {
    const { days, unplaced, empty } = new WeekPlan({ week: week ?? [], recipes, compare }, { today, shown });
    return { days, unplaced, empty };
  }, [week, recipes, compare, today, shown]);

  const move = useCallback(
    ({ recipe, slot: current }: PlannedRecipe, slot: WeekSlot | null) => {
      if (current?.day !== slot?.day || current?.meal !== slot?.meal) {
        report(weekUseCases.place(recipe.id, slot), placedLabel(recipe.title, slot));
      }
    },
    [report, weekUseCases],
  );

  const remove = useCallback(
    ({ recipe }: PlannedRecipe) =>
      report(
        weekUseCases.withdraw(recipe.id),
        withdrawnLabel(shopping.selection.some(({ recipeId }) => recipeId === recipe.id)),
      ),
    [report, weekUseCases, shopping.selection],
  );

  const markCooked = useCallback(
    ({ recipe }: PlannedRecipe) =>
      report(recipeUseCases.markCooked(recipe.id), t('recipeActions.markedCooked')),
    [report, recipeUseCases],
  );

  return {
    ...plan,
    loading: week === null,
    error: weekError,
    today,
    shown,
    setShown,
    move,
    remove,
    markCooked,
  };
};
