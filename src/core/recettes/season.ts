import { capitalize } from '../shared/text';

export const MONTH_NAMES = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

const nameOf = (month: number): string => MONTH_NAMES[month - 1] ?? '';

const previous = (month: number): number => (month === 1 ? 12 : month - 1);
const next = (month: number): number => (month === 12 ? 1 : month + 1);

export const isInSeason = (months: number[], month: number): boolean =>
  months.length === 0 || months.includes(month);

export const isAllYear = (months: number[]): boolean => months.length === 0 || months.length === 12;

/** « Septembre à février », « Mars à avril, septembre », « Toute l’année ». */
export const seasonLabel = (months: number[]): string => {
  if (isAllYear(months)) {
    return 'Toute l’année';
  }
  const starts = months.filter((month) => !months.includes(previous(month))).sort((a, b) => a - b);
  const periods = starts.map((start) => {
    let end = start;
    while (months.includes(next(end))) {
      end = next(end);
    }
    return start === end ? nameOf(start) : `${nameOf(start)} à ${nameOf(end)}`;
  });
  return capitalize(periods.join(', '));
};
