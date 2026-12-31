import type { PlannedRecipe, WeekDay, WeekShown, WeekSlot } from '@/core/domain/week/interface';
import { slotId, UNPLACED, useWeekBoard } from '@/hooks/week/useWeekBoard';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import { cx } from '@/ui/design-system/cx';
import { capitalize } from '@/ui/labels/text';
import { weekdayLabel } from '@/ui/labels/week';
import { t } from '@/ui/locales/t';
import MoveDialog from './MoveDialog';
import PlannedRecipeCard from './PlannedRecipeCard';
import WeekPicker from './WeekPicker';

type WeekBoardProps = {
  days: WeekDay[];
  unplaced: PlannedRecipe[];
  today: string;
  shown: WeekShown;
  onShow: (shown: WeekShown) => void;
  onMove: (planned: PlannedRecipe, slot: WeekSlot | null) => void;
  onCooked: (planned: PlannedRecipe) => void;
  onRemove: (planned: PlannedRecipe) => void;
};

const WeekBoard = ({ days, unplaced, today, shown, onShow, onMove, onCooked, onRemove }: WeekBoardProps) => {
  const { board, openDays, drag, start, moving, clickHandle, openMove, closeMove, moveTo } = useWeekBoard({
    days,
    unplaced,
    onMove,
  });

  const dropZone = (id: string, open = true) => ({
    'data-drop-target': open ? id : undefined,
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
      <WeekPicker shown={shown} onChange={onShow} />
      <ol className="flex flex-col gap-6">
        {board.map(({ day, past, meals }) => (
          <li key={day} className="grid grid-cols-1 gap-2 @3xl:grid-cols-[13rem_minmax(0,1fr)] @3xl:gap-4">
            <div>
              <Title level={2} size="section" tone={past ? 'muted' : 'ink'}>
                {capitalize(weekdayLabel(day))}
              </Title>
              {day === today && (
                <Text variant="caption" tone="accent">
                  {t('week.today')}
                </Text>
              )}
            </div>
            <div className="grid grid-cols-1 gap-2 empty:hidden @5xl:grid-cols-3 @5xl:gap-4">
              {meals.map(({ meal, planned }) => (
                <div key={meal} {...dropZone(slotId({ day, meal }), !past)}>
                  <Text variant="caption">{t(`week.meals.${meal}`)}</Text>
                  {cards(planned)}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <MoveDialog
        moving={moving}
        days={openDays}
        shown={shown}
        onShow={onShow}
        onMove={moveTo}
        onClose={closeMove}
      />
    </div>
  );
};

export default WeekBoard;
