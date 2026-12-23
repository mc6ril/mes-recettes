import type { IngredientNutrition, Macros, NutritionSummary } from '@/core/nutrition/interface';
import { servingsLabel } from './recipe';

export const MACRO_LABELS: { key: keyof Macros; label: string; fill: string }[] = [
  { key: 'protein', label: 'Protéines', fill: 'bg-protein' },
  { key: 'carbs', label: 'Glucides', fill: 'bg-carbs' },
  { key: 'fat', label: 'Lipides', fill: 'bg-fat' },
];

export const CIQUAL = {
  table: 'https://ciqual.anses.fr/',
  dataset: 'https://doi.org/10.5281/zenodo.17550133',
  licence: 'https://creativecommons.org/licenses/by/4.0/deed.fr',
};

const rounded = (value: number, step: number): string =>
  (Math.round(value / step) * step).toLocaleString('fr-FR');

type ReadyNutrition = Extract<NutritionSummary, { status: 'ready' }>;

export const energyLabel = ({ kcal, scope }: ReadyNutrition, unit: string): string =>
  scope === 'recipe'
    ? `≈ ${rounded(kcal, 10)} kcal pour toute la recette`
    : `≈ ${rounded(kcal, 10)} kcal par ${servingsLabel(1, unit)}`;

export const isPartial = (summary: NutritionSummary): boolean =>
  summary.status === 'ready' && summary.missing.length + summary.unclear.length > 0;

export const gramsLabel = (grams: number): string => `${rounded(grams, 1)} g`;

export const namesLabel = (names: string[]): string => names.map((name) => name.toLowerCase()).join(', ');

export const per100Label = ({ kcal, protein, carbs, fat }: IngredientNutrition): string => {
  const [p, c, f] = [protein, carbs, fat].map((value) =>
    value.toLocaleString('fr-FR', { maximumFractionDigits: 1 }),
  );
  return `${rounded(kcal, 1)}\u00a0kcal · protéines\u00a0${p}\u00a0g · glucides\u00a0${c}\u00a0g · lipides\u00a0${f}\u00a0g`;
};
