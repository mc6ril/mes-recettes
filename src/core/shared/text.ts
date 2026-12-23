/** Texte comparable : sans accent, sans casse, ligatures et apostrophes unifiées. */
export const fold = (text: string): string =>
  text.replace(/œ/gi, 'oe').replace(/[’‘]/g, "'").normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export const slug = (text: string): string =>
  fold(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const squeeze = (text: string): string => text.replace(/\s+/g, ' ').trim();

export const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
