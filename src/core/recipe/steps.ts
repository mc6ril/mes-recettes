/** Durées citées dans une étape, en minutes, sans doublon ; la borne basse d'une fourchette. */
export const stepDurations = (step: string, duration: RegExp): number[] => {
  const found = [...step.matchAll(duration)].map(([, hours, rest, minutes]) =>
    hours ? Number(hours) * 60 + Number(rest ?? 0) : Number(minutes),
  );
  return [...new Set(found)].filter((minutes) => minutes > 0);
};
