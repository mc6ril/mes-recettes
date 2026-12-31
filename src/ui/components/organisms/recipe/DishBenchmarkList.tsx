import { ArrowDown, ArrowUp, Check, type LucideIcon } from 'lucide-react';
import { useId } from 'react';
import type { Benchmark } from '@/core/domain/nutrition/interface';
import TextLink from '@/ui/components/atoms/link/TextLink';
import Phrase from '@/ui/components/atoms/text/Phrase';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import type { TextTone } from '@/ui/design-system/typography';
import { benchmarkDetail, causesLabel, WHO_DIET } from '@/ui/labels/nutrition';
import { t } from '@/ui/locales/t';

const LEVELS: Record<Benchmark['level'], { icon: LucideIcon; tone: TextTone }> = {
  good: { icon: Check, tone: 'accent' },
  low: { icon: ArrowDown, tone: 'note' },
  high: { icon: ArrowUp, tone: 'variant' },
};

const BenchmarkRow = ({ benchmark }: { benchmark: Benchmark }) => {
  const { icon: Icon, tone } = LEVELS[benchmark.level];

  return (
    <li className="flex items-center justify-between gap-4 border-b py-2.5">
      <div>
        <Text>{t(`benchmarks.names.${benchmark.key}`)}</Text>
        <Text variant="caption">{benchmarkDetail(benchmark)}</Text>
        {benchmark.causes.length > 0 && <Text variant="caption">{causesLabel(benchmark.causes)}</Text>}
      </div>
      <Text as="div" variant="strong" tone={tone} className="flex shrink-0 items-center gap-1.5">
        <Icon className="size-4" aria-hidden />
        {t(`benchmarks.levels.${benchmark.level}`)}
      </Text>
    </li>
  );
};

const DishBenchmarkList = ({ benchmarks }: { benchmarks: Benchmark[] }) => {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2">
      <Title level={3} size="section" id={titleId}>
        {t('benchmarks.title')}
      </Title>
      <ul className="border-t">
        {benchmarks.map((benchmark) => (
          <BenchmarkRow key={benchmark.key} benchmark={benchmark} />
        ))}
      </ul>
      <Text variant="caption">
        <Phrase
          text={t('benchmarks.source')}
          tags={{ who: (content) => <TextLink href={WHO_DIET}>{content}</TextLink> }}
        />
      </Text>
    </section>
  );
};

export default DishBenchmarkList;
