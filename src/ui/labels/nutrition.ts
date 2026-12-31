import type {
  Benchmark,
  IngredientNutrition,
  Macros,
  NutritionSummary,
} from '@/core/domain/nutrition/interface';
import { LANGUAGE, t } from '@/ui/locales/t';
import { servingsLabel } from './recipe';

export const MACROS: { key: keyof Macros; fill: string }[] = [
  { key: 'protein', fill: 'bg-protein' },
  { key: 'carbs', fill: 'bg-carbs' },
  { key: 'fat', fill: 'bg-fat' },
];

export const CIQUAL = {
  table: 'https://ciqual.anses.fr/',
  dataset: 'https://doi.org/10.5281/zenodo.17550133',
  licence: 'https://creativecommons.org/licenses/by/4.0/deed.fr',
};

const rounded = (value: number, step: number): string =>
  (Math.round(value / step) * step).toLocaleString(LANGUAGE);

export const WHO_DIET = 'https://www.who.int/fr/news-room/fact-sheets/detail/healthy-diet';

const STEPS: Record<Benchmark['key'], number> = { produce: 10, fiber: 1, protein: 1, saturated: 1 };

export const benchmarkValue = ({ key, value }: Benchmark): string =>
  t(`benchmarks.values.${key}`, { value: rounded(value, STEPS[key]) });

export const benchmarkDetail = ({ key, value, target }: Benchmark): string =>
  t(`benchmarks.details.${key}`, { value: rounded(value, STEPS[key]), target });

export const causesLabel = (causes: Benchmark['causes']): string =>
  t('benchmarks.causes', {
    causes: causes
      .map(({ name, share }) => t('benchmarks.cause', { name: name.toLowerCase(), share }))
      .join(', '),
  });

type ReadyNutrition = Extract<NutritionSummary, { status: 'ready' }>;

export const energyLabel = ({ kcal, scope }: ReadyNutrition, unit: string): string =>
  scope === 'recipe'
    ? t('nutrition.energyPerRecipe', { kcal: rounded(kcal, 10) })
    : t('nutrition.energyPerServing', { kcal: rounded(kcal, 10), unit: servingsLabel(1, unit) });

export const isPartial = (summary: NutritionSummary): boolean =>
  summary.status === 'ready' && summary.missing.length + summary.unclear.length > 0;

export const gramsLabel = (grams: number): string => t('nutrition.grams', { grams: rounded(grams, 1) });

export const namesLabel = (names: string[]): string => names.map((name) => name.toLowerCase()).join(', ');

export const incompleteLabel = (missing: string[]): string =>
  missing.length > 0
    ? t('nutrition.incompleteWith', { names: namesLabel(missing) })
    : t('nutrition.incomplete');

const oneDecimal = (value: number): string => value.toLocaleString(LANGUAGE, { maximumFractionDigits: 1 });

export const per100Label = ({ kcal, protein, carbs, fat }: IngredientNutrition): string =>
  t('nutrition.per100', {
    kcal: rounded(kcal, 1),
    protein: oneDecimal(protein),
    carbs: oneDecimal(carbs),
    fat: oneDecimal(fat),
  });
