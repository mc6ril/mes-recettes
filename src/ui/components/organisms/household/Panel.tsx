import type { ReactNode } from 'react';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';

type PanelProps = { title: string; text?: string; children: ReactNode };

const Panel = ({ title, text, children }: PanelProps) => (
  <section className="grid gap-4 border-t py-7 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-10">
    <div className="flex flex-col gap-1">
      <Title level={2} size="section">
        {title}
      </Title>
      {text && <Text variant="muted">{text}</Text>}
    </div>
    <div className="flex flex-col items-start gap-4">{children}</div>
  </section>
);

export default Panel;
