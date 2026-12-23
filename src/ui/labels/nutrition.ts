import type { Benchmark, IngredientNutrition, Macros, NutritionSummary } from '@/core/nutrition/interface';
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

export const WHO_DIET = 'https://www.who.int/fr/news-room/fact-sheets/detail/healthy-diet';

export const LEVEL_LABELS: Record<Benchmark['level'], string> = {
  good: 'bien',
  low: 'un peu juste',
  high: 'élevé',
};

const BENCHMARK_LABELS: Record<
  Benchmark['key'],
  { name: string; unit: string; bound: string; step: number }
> = {
  produce: { name: 'Légumes et fruits', unit: 'g', bound: 'au moins', step: 10 },
  fiber: { name: 'Fibres', unit: 'g', bound: 'au moins', step: 1 },
  protein: { name: 'Protéines', unit: '% des calories', bound: 'au moins', step: 1 },
  saturated: { name: 'Graisses saturées', unit: '% des calories', bound: 'au plus', step: 1 },
};

export const benchmarkValue = ({ key, value }: Benchmark): string => {
  const { unit, step } = BENCHMARK_LABELS[key];
  return `${rounded(value, step)}\u00a0${unit.charAt(0)}`;
};

export const benchmarkLabel = ({ key, value, target }: Benchmark): { name: string; detail: string } => {
  const { name, unit, bound, step } = BENCHMARK_LABELS[key];
  return {
    name,
    detail: `${rounded(value, step)}\u00a0${unit}, repère : ${bound} ${target}\u00a0${unit.charAt(0)}`,
  };
};

export const causesLabel = (causes: Benchmark['causes']): string =>
  `Surtout : ${causes.map(({ name, share }) => `${name.toLowerCase()} (${share}\u00a0%)`).join(', ')}`;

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
