import { extendTailwindMerge } from 'tailwind-merge';

/** Tailles déclarées dans tokens.css : sans elles, text-title passerait pour une couleur. */
const TEXT_SIZES = ['caption', 'title', 'headline', 'hero', 'step'];

const merge = extendTailwindMerge({ extend: { theme: { text: TEXT_SIZES } } });

/** Assemble des classes Tailwind ; en cas de conflit, la dernière l'emporte. */
export const cx = (...classes: (string | false | null | undefined)[]): string =>
  merge(classes.filter(Boolean).join(' '));
