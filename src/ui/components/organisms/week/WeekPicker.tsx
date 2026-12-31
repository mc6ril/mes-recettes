import type { WeekShown } from '@/core/domain/week/interface';
import Segmented from '@/ui/components/atoms/action/Segmented';
import { t } from '@/ui/locales/t';

const WEEKS: WeekShown[] = ['current', 'next'];

type WeekPickerProps = { shown: WeekShown; onChange: (shown: WeekShown) => void };

const WeekPicker = ({ shown, onChange }: WeekPickerProps) => (
  <div>
    <Segmented
      label={t('week.shown.label')}
      value={shown}
      onChange={onChange}
      options={WEEKS.map((value) => ({ value, label: t(`week.shown.${value}`) }))}
    />
  </div>
);

export default WeekPicker;
