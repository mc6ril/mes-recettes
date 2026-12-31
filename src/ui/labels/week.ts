import type { WeekSlot } from '@/core/domain/week/interface';
import { LANGUAGE, t } from '@/ui/locales/t';

const WEEKDAY = new Intl.DateTimeFormat(LANGUAGE, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

export const weekdayLabel = (day: string): string => WEEKDAY.format(new Date(`${day}T00:00:00Z`));

export const withdrawnLabel = (inShopping: boolean): string =>
  inShopping ? t('week.removedEverywhere') : t('week.removed');

export const placedLabel = (title: string, slot: WeekSlot | null): string =>
  slot
    ? t(`week.placed.${slot.meal}`, { title, day: weekdayLabel(slot.day) })
    : t('week.placed.later', { title });
