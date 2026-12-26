import { seasonPeriods } from '@/core/recettes/season';
import { capitalize } from '@/core/shared/text';
import { LANGUAGE, t } from '@/ui/locales/t';

const MONTH = new Intl.DateTimeFormat(LANGUAGE, { month: 'long', timeZone: 'UTC' });
const MONTH_AND_YEAR = new Intl.DateTimeFormat(LANGUAGE, { month: 'long', year: 'numeric', timeZone: 'UTC' });
const FULL_DATE = new Intl.DateTimeFormat(LANGUAGE, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const monthLabel = (month: number): string => MONTH.format(Date.UTC(2024, month - 1));

export const hasDay = (key: string): boolean => key.split('-').length === 3;

/** « 23 décembre 2026 », ou « août 2023 » quand le jour est inconnu. */
export const cookedLabel = (key: string): string => {
  const [year, month, day] = key.split('-').map(Number);
  const date = Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1);
  return (hasDay(key) ? FULL_DATE : MONTH_AND_YEAR).format(date);
};

/** « Septembre à février », « Mars à avril, septembre », « Toute l’année ». */
export const seasonLabel = (months: number[]): string => {
  const periods = seasonPeriods(months).map(({ from, to }) =>
    from === to ? monthLabel(from) : t('dates.period', { from: monthLabel(from), to: monthLabel(to) }),
  );
  return periods.length === 0 ? t('dates.allYear') : capitalize(periods.join(', '));
};

/** Durée d'une recette : 45 min, 1 h, 1 h 30. */
export const durationLabel = (total: number): string => {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) {
    return t('dates.minutes', { minutes });
  }
  return minutes === 0
    ? t('dates.hours', { hours })
    : t('dates.hoursAndMinutes', { hours, minutes: String(minutes).padStart(2, '0') });
};
