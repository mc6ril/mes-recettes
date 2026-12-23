import { findIngredient } from '../ingredients/catalogue';
import { slug, squeeze } from '../shared/text';
import type { Ingredient } from './model';

const GLYPHS: Record<string, string> = {
  '½': '1/2',
  '¼': '1/4',
  '¾': '3/4',
  '⅓': '1/3',
  '⅔': '2/3',
  '⅛': '1/8',
};

const NUMBER = String.raw`(?:\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)`;
const QUANTITY = new RegExp(String.raw`^(${NUMBER})(?:\s*(?:-|–|à)\s*(${NUMBER}))?\s*`);

/** Écritures acceptées de chaque unité, la plus longue d'abord. */
const UNITS: [RegExp, string][] = [
  [/^kg/i, 'kg'],
  [/^(?:grammes?|gr|g)/i, 'g'],
  [/^ml/i, 'ml'],
  [/^cl/i, 'cl'],
  [/^(?:litres?|l)/i, 'l'],
  [/^(?:cuill[eè]res? à soupe|c\.?\s?à\.?\s?soupe|c\.?\s?à\.?\s?s\.?|c\.?\s?s\.?)/i, 'cs'],
  [/^(?:cuill[eè]res? à café|c\.?\s?à\.?\s?café|c\.?\s?à\.?\s?c\.?|c\.?\s?c\.?)/i, 'cc'],
  [/^bottes?/i, 'botte'],
  [/^bouquets?/i, 'bouquet'],
  [/^gousses?/i, 'gousse'],
  [/^tranches?/i, 'tranche'],
  [/^pincées?/i, 'pincée'],
  [/^sachets?/i, 'sachet'],
  [/^feuilles?/i, 'feuille'],
  [/^branches?/i, 'branche'],
  [/^brins?/i, 'brin'],
  [/^pots?/i, 'pot'],
  [/^paquets?/i, 'paquet'],
  [/^boîtes?/i, 'boîte'],
];

const TRAILING = new RegExp(
  String.raw`^(.+?)[\s:,]+(${NUMBER}(?:\s*(?:-|–|à)\s*${NUMBER})?)\s*([^\d(]*?)(\s*\([^()]*\))?$`,
);

const toNumber = (text: string): number =>
  text
    .replace(',', '.')
    .split(/\s+/)
    .reduce((total, part) => {
      const [top, bottom] = part.split('/').map(Number);
      return total + (bottom ? (top ?? 0) / bottom : (top ?? 0));
    }, 0);

const expandGlyphs = (text: string): string =>
  text.replace(/(\d)?\s?([½¼¾⅓⅔⅛])/g, (_, whole: string | undefined, glyph: string) =>
    [whole, GLYPHS[glyph]].filter(Boolean).join(' '),
  );

const takeUnit = (text: string): { unit: string | null; rest: string } => {
  for (const [pattern, unit] of UNITS) {
    const match = pattern.exec(text)?.[0];
    const after = match === undefined ? '' : text.slice(match.length);
    if (match !== undefined && /^\.?(?:\s|$)/.test(after)) {
      return { unit, rest: after.replace(/^\./, '').trim() };
    }
  }
  return { unit: null, rest: text };
};

/** « polenta 110 g » devient « 110 g polenta » ; un numéro qui fait partie du nom reste en place. */
const amountFirst = (text: string): string => {
  const [, name = '', amount, unitText = '', note = ''] = TRAILING.exec(text) ?? [];
  if (!amount || QUANTITY.test(text) || findIngredient(text)) {
    return text;
  }
  const { unit, rest } = takeUnit(unitText);
  const isAmount = unitText ? unit !== null && rest === '' : findIngredient(name) !== null;
  return isAmount ? squeeze(`${amount} ${unitText} ${name}${note}`) : text;
};

/** Lit « 1/2 botte de persil (plat) » ; null pour une ligne vide. */
export const parseIngredientLine = (text: string): Ingredient | null => {
  const clean = amountFirst(
    squeeze(expandGlyphs(text))
      .replace(/^[-•]\s*/, '')
      .replace(/^une?\s+/i, '1 '),
  );
  if (!clean) {
    return null;
  }
  const amount = QUANTITY.exec(clean);
  const { unit, rest } = amount ? takeUnit(clean.slice(amount[0].length)) : { unit: null, rest: clean };
  const named = rest.replace(/^(?:de la |de l['’]|du |des |de |d['’]\s?)/i, '');
  const note = /\s*\(([^()]*)\)$/.exec(named);
  const name = (note ? named.slice(0, note.index) : named).trim() || clean;
  return {
    ingredientId: findIngredient(name)?.id ?? slug(name),
    name,
    quantity: amount?.[1] ? toNumber(amount[1]) : null,
    quantityMax: amount?.[2] ? toNumber(amount[2]) : null,
    unit,
    note: note?.[1] ?? null,
  };
};

const numberText = (value: number): string => {
  const eighths = value * 8;
  const whole = Math.floor(value);
  const rest = Math.round((value - whole) * 8);
  if (Number.isInteger(value) || !Number.isInteger(eighths) || value > 10) {
    return String(value).replace('.', ',');
  }
  const divisor = rest % 4 === 0 ? 4 : rest % 2 === 0 ? 2 : 1;
  const fraction = `${rest / divisor}/${8 / divisor}`;
  return whole ? `${whole} ${fraction}` : fraction;
};

/** Ligne telle qu'on la modifie dans le formulaire ; relue à l'identique par parseIngredientLine. */
export const ingredientToText = ({ quantity, quantityMax, unit, name, note }: Ingredient): string =>
  [
    quantity === null
      ? ''
      : numberText(quantity) + (quantityMax === null ? '' : ` à ${numberText(quantityMax)}`),
    unit ?? '',
    name,
    note ? `(${note})` : '',
  ]
    .filter(Boolean)
    .join(' ');
