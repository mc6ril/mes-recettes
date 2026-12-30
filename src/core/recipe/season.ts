const previous = (month: number): number => (month === 1 ? 12 : month - 1);
const next = (month: number): number => (month === 12 ? 1 : month + 1);

export const isInSeason = (months: number[], month: number): boolean =>
  months.length === 0 || months.includes(month);

export const isAllYear = (months: number[]): boolean => months.length === 0 || months.length === 12;

/** Mois qui se suivent, réunis en périodes ; aucune si la recette vaut toute l'année. */
export const seasonPeriods = (months: number[]): { from: number; to: number }[] => {
  if (isAllYear(months)) {
    return [];
  }
  const starts = months.filter((month) => !months.includes(previous(month))).sort((a, b) => a - b);
  return starts.map((from) => {
    let to = from;
    while (months.includes(next(to))) {
      to = next(to);
    }
    return { from, to };
  });
};
