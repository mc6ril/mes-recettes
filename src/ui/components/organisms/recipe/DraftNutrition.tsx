import { ArrowDown, ArrowUp, Check, type LucideIcon } from 'lucide-react';
import { useId } from 'react';
import type { Benchmark, NutritionSummary } from '@/core/nutrition/interface';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import { cx } from '@/ui/design-system/cx';
import type { TextTone } from '@/ui/design-system/typography';
import {
  benchmarkLabel,
  benchmarkValue,
  causesLabel,
  energyLabel,
  LEVEL_LABELS,
  namesLabel,
} from '@/ui/labels/nutrition';

const LEVELS: Record<Benchmark['level'], { icon: LucideIcon; tone: TextTone; fill: string }> = {
  good: { icon: Check, tone: 'accent', fill: 'bg-accent' },
  low: { icon: ArrowDown, tone: 'note', fill: 'bg-note' },
  high: { icon: ArrowUp, tone: 'variant', fill: 'bg-variant' },
};

type GaugeProps = { benchmark: Benchmark; before: Benchmark | undefined };

const Gauge = ({ benchmark, before }: GaugeProps) => {
  const { value, target, level, causes } = benchmark;
  const { icon: Icon, tone, fill } = LEVELS[level];
  const now = benchmarkValue(benchmark);
  const then = before && benchmarkValue(before);
  return (
    <li className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <Text as="div" tone="ink" className="flex items-center gap-2">
          <Text as="span" tone={tone}>
            <Icon className="size-4" aria-hidden />
          </Text>
          {benchmarkLabel(benchmark).name}
          <Text as="span" hidden>
            {LEVEL_LABELS[level]}
          </Text>
        </Text>
        <div className="flex shrink-0 items-baseline gap-1.5">
          {then && then !== now && <Text variant="caption">{then} →</Text>}
          <Text variant="value">{now}</Text>
        </div>
      </div>
      <div aria-hidden className="relative h-2 rounded-full bg-surface-sunken">
        <div
          className={cx('h-full rounded-full transition-[width,background-color] duration-300', fill)}
          style={{ width: `${Math.min(100, (value / target) * 50)}%` }}
        />
        <div className="absolute -inset-y-1 left-1/2 w-0.5 rounded-full bg-ink" />
      </div>
      {causes.length > 0 && <Text variant="caption">{causesLabel(causes)}</Text>}
    </li>
  );
};

type DraftNutritionProps = { summary: NutritionSummary; before: Benchmark[]; servingsUnit: string };

const DraftNutrition = ({ summary, before, servingsUnit }: DraftNutritionProps) => {
  const titleId = useId();
  const ready = summary.status === 'ready';
  const benchmarks = ready ? summary.benchmarks : [];
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-5 rounded-lg border bg-surface p-5 lg:sticky lg:top-24 lg:self-start"
    >
      <div>
        <Title level={3} size="section" id={titleId}>
          Repères
        </Title>
        <Text variant="muted">
          {ready
            ? energyLabel(summary, servingsUnit)
            : 'Ils apparaissent dès que les quantités sont remplies.'}
        </Text>
      </div>
      {benchmarks.length > 0 && (
        <>
          <ul className="flex flex-col gap-5">
            {benchmarks.map((benchmark) => (
              <Gauge
                key={benchmark.key}
                benchmark={benchmark}
                before={before.find(({ key }) => key === benchmark.key)}
              />
            ))}
          </ul>
          <Text variant="caption">Le trait marque le repère à atteindre, ou à ne pas dépasser.</Text>
        </>
      )}
      {ready && benchmarks.length === 0 && (
        <Text variant="caption">Pas de repères ici : ils ne valent que pour un plat.</Text>
      )}
      {summary.missing.length > 0 && (
        <Text variant="caption">Non compté : {namesLabel(summary.missing)}.</Text>
      )}
    </section>
  );
};

export default DraftNutrition;
