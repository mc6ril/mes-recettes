const two = (value: number): string => String(value).padStart(2, '0');

/** Jour local au format 2026-12-23. */
export const dayKey = (date: Date): string =>
  `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
