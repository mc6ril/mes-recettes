import { ArrowDown, ArrowUp, Check, type LucideIcon } from 'lucide-react';
import { useId } from 'react';
import type { Benchmark } from '@/core/nutrition/interface';
import TextLink from '@/ui/components/atoms/link/TextLink';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import type { TextTone } from '@/ui/design-system/typography';
import { benchmarkLabel, causesLabel, LEVEL_LABELS, WHO_DIET } from '@/ui/labels/nutrition';

const LEVELS: Record<Benchmark['level'], { icon: LucideIcon; tone: TextTone }> = {
  good: { icon: Check, tone: 'accent' },
  low: { icon: ArrowDown, tone: 'note' },
  high: { icon: ArrowUp, tone: 'variant' },
};

const BenchmarkRow = ({ benchmark }: { benchmark: Benchmark }) => {
  const { icon: Icon, tone } = LEVELS[benchmark.level];
  const { name, detail } = benchmarkLabel(benchmark);
  return (
    <li className="flex items-center justify-between gap-4 border-b py-2.5">
      <div>
        <Text>{name}</Text>
        <Text variant="caption">{detail}</Text>
        {benchmark.causes.length > 0 && <Text variant="caption">{causesLabel(benchmark.causes)}</Text>}
      </div>
      <Text as="div" variant="strong" tone={tone} className="flex shrink-0 items-center gap-1.5">
        <Icon className="size-4" aria-hidden />
        {LEVEL_LABELS[benchmark.level]}
      </Text>
    </li>
  );
};

const DishBenchmarkList = ({ benchmarks }: { benchmarks: Benchmark[] }) => {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2">
      <Title level={3} size="section" id={titleId}>
        Repères pour un plat
      </Title>
      <ul className="border-t">
        {benchmarks.map((benchmark) => (
          <BenchmarkRow key={benchmark.key} benchmark={benchmark} />
        ))}
      </ul>
      <Text variant="caption">
        D’après les <TextLink href={WHO_DIET}>conseils de l’OMS</TextLink> pour une journée. La part d’un plat
        pour les légumes et les fibres est notre estimation. L’équilibre se joue sur la journée.
      </Text>
    </section>
  );
};

export default DishBenchmarkList;
