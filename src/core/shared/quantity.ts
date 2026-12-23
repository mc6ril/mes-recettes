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

/** Unités mesurées : écrites en décimales, jamais en fractions, et sans accord. */
const MEASURED = new Set(['g', 'kg', 'ml', 'cl', 'l']);

const UNIT_LABELS: Record<string, string> = { cs: 'c. à s.', cc: 'c. à c.' };

const INVARIABLE = new Set([...MEASURED, 'cs', 'cc']);

const decimal = (value: number, digits: number): string =>
  value.toLocaleString('fr-FR', { maximumFractionDigits: digits, useGrouping: false });

/** Nombre d'une recette : « 1 ½ » plutôt que « 1,5 » quand la fraction est usuelle. */
export const formatQuantity = (value: number): string => {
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

const measured = (value: number, unit: string): string => {
  if (unit === 'g' && value >= 1000) {
    return `${decimal(value / 1000, 2)} kg`;
  }
  if (unit === 'cl' && value >= 100) {
    return `${decimal(value / 100, 2)} l`;
  }
  return `${decimal(value, value >= 20 ? 0 : 1)} ${unit}`;
};

const unitLabel = (unit: string, value: number): string => {
  const label = UNIT_LABELS[unit] ?? unit;
  return value >= 2 && !INVARIABLE.has(unit) && !/[sx]$/.test(label) ? `${label}s` : label;
};

export const formatAmount = (value: number, unit: string | null): string => {
  if (unit && MEASURED.has(unit)) {
    return measured(value, unit);
  }
  return unit ? `${formatQuantity(value)} ${unitLabel(unit, value)}` : formatQuantity(value);
};

/** Quantité d'une ligne de recette, avec sa fourchette éventuelle ; vide si la quantité est libre. */
export const formatRange = (from: number | null, to: number | null, unit: string | null): string => {
  if (from === null) {
    return '';
  }
  return to === null ? formatAmount(from, unit) : `${formatQuantity(from)} à ${formatAmount(to, unit)}`;
};

/** Quantité pour `servings` portions, d'après une fiche écrite pour `base` (1 si elle ne le dit pas). */
export const scale = (quantity: number | null, servings: number, base: number | null): number | null =>
  quantity === null ? null : (quantity * servings) / (base ?? 1);
