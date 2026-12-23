export const spliced = <T>(list: T[], start: number, removed: number, ...added: T[]): T[] => [
  ...list.slice(0, start),
  ...added,
  ...list.slice(start + removed),
];
