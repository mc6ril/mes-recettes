import type { PlannedRecipe, WeekDay, WeekSlot } from '@/core/semaine/interface';
import { capitalize } from '@/core/shared/text';
import { slotId, UNPLACED, useWeekBoard } from '@/hooks/week/useWeekBoard';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import { cx } from '@/ui/design-system/cx';
import { weekdayLabel } from '@/ui/labels/week';
import { t } from '@/ui/locales/t';
import MoveDialog from './MoveDialog';
import PlannedRecipeCard from './PlannedRecipeCard';

type WeekBoardProps = {
  days: WeekDay[];
  unplaced: PlannedRecipe[];
  today: string;
  onMove: (planned: PlannedRecipe, slot: WeekSlot | null) => void;
  onCooked: (planned: PlannedRecipe) => void;
  onRemove: (planned: PlannedRecipe) => void;
};

const WeekBoard = ({ days, unplaced, today, onMove, onCooked, onRemove }: WeekBoardProps) => {
  const { drag, start, moving, clickHandle, openMove, closeMove, moveTo } = useWeekBoard({
    days,
    unplaced,
    onMove,
  });

  const dropZone = (id: string) => ({
    'data-drop-target': id,
    className: cx(
      'flex min-h-14 min-w-0 flex-col gap-2 rounded-lg border border-dashed p-2 transition-colors',
      drag?.targetId === id ? 'border-accent bg-accent-soft' : 'border-line',
    ),
  });

  const cards = (list: PlannedRecipe[]) => (
    <ul className="flex flex-col gap-2 empty:hidden">
      {list.map((planned) => (
        <PlannedRecipeCard
          key={planned.recipe.id}
          planned={planned}
          dragged={drag?.itemId === planned.recipe.id}
          onDragStart={(event) => start(planned.recipe.id, event)}
          onHandleClick={(event) => clickHandle(planned, event)}
          onMove={() => openMove(planned)}
          onCooked={() => onCooked(planned)}
          onRemove={() => onRemove(planned)}
        />
      ))}
    </ul>
  );

  return (
    <div className="@container flex flex-col gap-8">
      <section aria-labelledby="a-placer" className="flex flex-col gap-3">
        <Title level={2} size="title" id="a-placer">
          {t('week.unplaced')}
        </Title>
        <div {...dropZone(UNPLACED)}>
          {unplaced.length === 0 && <Text variant="caption">{t('week.allPlaced')}</Text>}
          {cards(unplaced)}
        </div>
      </section>
      <ol className="flex flex-col gap-6">
        {days.map(({ day, meals }) => (
          <li key={day} className="grid grid-cols-1 gap-2 @3xl:grid-cols-[13rem_minmax(0,1fr)] @3xl:gap-4">
            <div>
              <Title level={2} size="section">
                {capitalize(weekdayLabel(day))}
              </Title>
              {day === today && (
                <Text variant="caption" tone="accent">
                  {t('week.today')}
                </Text>
              )}
            </div>
            <div className="grid grid-cols-1 gap-2 @lg:grid-cols-2 @lg:gap-4">
              {meals.map(({ meal, planned }) => (
                <div key={meal} {...dropZone(slotId({ day, meal }))}>
                  <Text variant="caption">{t(`week.meals.${meal}`)}</Text>
                  {cards(planned)}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <MoveDialog moving={moving} days={days} onMove={moveTo} onClose={closeMove} />
    </div>
  );
};

export default WeekBoard;
