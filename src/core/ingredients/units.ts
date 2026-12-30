/** Codes des unités enregistrés dans les recettes ; leur écriture dépend de la langue. */
export const UNITS = [
  'g',
  'kg',
  'ml',
  'cl',
  'l',
  'cs',
  'cc',
  'pincée',
  'gousse',
  'tranche',
  'botte',
  'bouquet',
  'branche',
  'brin',
  'feuille',
  'sachet',
  'paquet',
  'pot',
  'boîte',
] as const;

export type Unit = (typeof UNITS)[number];

export const isUnit = (code: string): code is Unit => UNITS.some((unit) => unit === code);
