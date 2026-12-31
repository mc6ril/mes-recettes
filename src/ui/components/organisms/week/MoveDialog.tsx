import type { PlannedRecipe, WeekDay, WeekShown, WeekSlot } from '@/core/domain/week/interface';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';
import Modal from '@/ui/components/molecules/dialog/Modal';
import { capitalize } from '@/ui/labels/text';
import { weekdayLabel } from '@/ui/labels/week';
import { t } from '@/ui/locales/t';
import WeekPicker from './WeekPicker';

type MoveDialogProps = {
  moving: PlannedRecipe | null;
  days: WeekDay[];
  shown: WeekShown;
  onShow: (shown: WeekShown) => void;
  onMove: (slot: WeekSlot | null) => void;
  onClose: () => void;
};

const MoveDialog = ({ moving, days, shown, onShow, onMove, onClose }: MoveDialogProps) => (
  <Modal
    open={moving !== null}
    title={moving ? t('week.move', { title: moving.recipe.title }) : t('week.moveTo')}
    onClose={onClose}
  >
    <div className="flex flex-col gap-4">
      <WeekPicker shown={shown} onChange={onShow} />
      <ul className="flex flex-col gap-2">
        {days.map(({ day, meals }) => (
          <li key={day} className="flex flex-wrap items-center justify-between gap-2">
            <Text variant="label">{capitalize(weekdayLabel(day))}</Text>
            <div className="flex gap-2">
              {meals.map(({ meal }) => {
                const current = moving?.slot?.day === day && moving.slot.meal === meal;
                return (
                  <Button
                    key={meal}
                    variant={current ? 'primary' : 'secondary'}
                    pressed={current}
                    label={t(`week.slots.${meal}`, { day: weekdayLabel(day) })}
                    onClick={() => onMove({ day, meal })}
                  >
                    {t(`week.meals.${meal}`)}
                  </Button>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
      <Button onClick={() => onMove(null)}>{t('week.later')}</Button>
    </div>
  </Modal>
);

export default MoveDialog;
