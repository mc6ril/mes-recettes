import { isUnit, UNITS, type Unit } from '@/core/domain/ingredients/units';
import type { Amount } from '@/core/shared/quantity';
import { LANGUAGE, t } from '@/ui/locales/t';

const FRACTIONS: [number, string][] = [
  [1 / 8, '⅛'],
  [1 / 6, '⅙'],
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [3 / 8, '⅜'],
  [1 / 2, '½'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
];

/** Unités mesurées : écrites en décimales, jamais en fractions. */
const MEASURED = new Set(['g', 'kg', 'ml', 'cl', 'l']);

/** Unité à laquelle passer à partir d'une quantité. */
const LARGER: Partial<Record<string, { from: number; unit: Unit }>> = {
  g: { from: 1000, unit: 'kg' },
  cl: { from: 100, unit: 'l' },
};

const decimal = (value: number, digits: number): string =>
  value.toLocaleString(LANGUAGE, { maximumFractionDigits: digits, useGrouping: false });

/** Nombre d'une recette : « 1 ½ » plutôt que « 1,5 » quand la fraction est usuelle. */
export const numberLabel = (value: number): string => {
  const whole = Math.floor(value + 0.001);
  const rest = value - whole;
  if (Math.abs(rest) < 0.02) {
    return String(whole);
  }
  const fraction = FRACTIONS.find(([part]) => Math.abs(part - rest) < 0.02)?.[1];
  if (!fraction) {
    return decimal(value, 1);
  }
  return whole === 0 ? fraction : `${whole} ${fraction}`;
};

/** Une unité importée que l'app ne connaît pas s'écrit comme dans la fiche. */
const withUnit = (number: string, unit: string, count: number): string => {
  if (isUnit(unit)) {
    return t(`units.${unit}`, { number, count });
  }
  return `${number} ${unit}${count >= 2 && !/[sx]$/.test(unit) ? 's' : ''}`;
};

export const amountLabel = ({ quantity, unit }: Amount): string => {
  if (!unit) {
    return numberLabel(quantity);
  }
  const larger = LARGER[unit];
  if (larger && quantity >= larger.from) {
    return withUnit(decimal(quantity / larger.from, 2), larger.unit, quantity);
  }
  return MEASURED.has(unit)
    ? withUnit(decimal(quantity, quantity >= 20 ? 0 : 1), unit, quantity)
    : withUnit(numberLabel(quantity), unit, quantity);
};

/** Quantités d'un même ingrédient dans des unités qui ne s'additionnent pas. */
export const amountsLabel = (amounts: Amount[]): string => amounts.map(amountLabel).join(' + ');

/** Quantité d'une recette, avec sa fourchette éventuelle ; vide si elle est libre. */
export const rangeLabel = (from: number | null, to: number | null, unit: string | null): string => {
  if (from === null) {
    return '';
  }
  return to === null
    ? amountLabel({ quantity: from, unit })
    : t('units.range', { from: numberLabel(from), to: amountLabel({ quantity: to, unit }) });
};

/** Unités à proposer, dont celles de la ligne que l'app ne connaît pas. */
export const unitOptions = (current: (string | null)[]): { value: string; label: string }[] => [
  { value: '', label: t('unitNames.none') },
  ...UNITS.map((unit) => ({ value: unit, label: t(`unitNames.${unit}`) })),
  ...[...new Set(current)].flatMap((unit) => (unit && !isUnit(unit) ? [{ value: unit, label: unit }] : [])),
];
