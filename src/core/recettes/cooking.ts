const DURATION =
  /(\d+)\s*h(?:eures?)?\b\s*(\d{1,2})?(?!\s*(?:min|\d))|(\d+)\s*(?:(?:à|-|–)\s*\d+\s*)?min(?:utes?|\b)/gi;

/** Durées citées dans une étape, en minutes, sans doublon ; la borne basse d'une fourchette. */
export const stepDurations = (step: string): number[] => {
  const found = [...step.matchAll(DURATION)].map(([, hours, rest, minutes]) =>
    hours ? Number(hours) * 60 + Number(rest ?? 0) : Number(minutes),
  );
  return [...new Set(found)].filter((minutes) => minutes > 0);
};
