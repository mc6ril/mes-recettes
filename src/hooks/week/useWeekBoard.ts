import { type MouseEvent, useMemo, useState } from 'react';
import type { PlannedRecipe, WeekDay, WeekSlot } from '@/core/semaine/interface';
import { useDragToTarget } from '@/hooks/drag/useDragToTarget';

export const UNPLACED = 'unplaced';

export const slotId = ({ day, meal }: WeekSlot): string => `${day}-${meal}`;

type WeekBoard = {
  days: WeekDay[];
  unplaced: PlannedRecipe[];
  onMove: (planned: PlannedRecipe, slot: WeekSlot | null) => void;
};

export const useWeekBoard = ({ days, unplaced, onMove }: WeekBoard) => {
  const [moving, setMoving] = useState<PlannedRecipe | null>(null);
  const { slots, planned } = useMemo(() => {
    const meals = days.flatMap(({ day, meals: list }) => list.map((entry) => ({ day, ...entry })));
    return {
      slots: new Map(meals.map(({ day, meal }) => [slotId({ day, meal }), { day, meal }])),
      planned: [...unplaced, ...meals.flatMap((entry) => entry.planned)],
    };
  }, [days, unplaced]);

  const board = useMemo(
    () =>
      days.map(({ meals, ...rest }) => ({
        ...rest,
        meals: meals.filter(
          ({ meal, planned: list }) => list.length > 0 || (!rest.past && meal !== 'gouter'),
        ),
      })),
    [days],
  );

  const { drag, start, endsDrag } = useDragToTarget({
    onDrop: (recipeId, targetId) => {
      const dropped = planned.find(({ recipe }) => recipe.id === recipeId);
      if (dropped) {
        onMove(dropped, slots.get(targetId) ?? null);
      }
    },
  });

  return {
    board,
    openDays: days.filter(({ past }) => !past),
    drag,
    start,
    moving,
    openMove: setMoving,
    clickHandle: (chosen: PlannedRecipe, event: MouseEvent<HTMLButtonElement>) => {
      if (!endsDrag(event)) {
        setMoving(chosen);
      }
    },
    closeMove: () => setMoving(null),
    moveTo: (slot: WeekSlot | null) => {
      if (moving) {
        onMove(moving, slot);
      }
      setMoving(null);
    },
  };
};
