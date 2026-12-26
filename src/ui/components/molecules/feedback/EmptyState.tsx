import type { ReactNode } from 'react';
import Torchon from '@/ui/components/atoms/display/Torchon';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';

type EmptyStateProps = { title: string; text: string; action?: ReactNode; seed?: string };

const EmptyState = ({ title, text, action, seed = 'vide' }: EmptyStateProps) => (
  <div className="flex flex-col items-start gap-4 py-10 sm:flex-row sm:items-center sm:gap-8">
    <Torchon category="Basique" seed={seed} className="aspect-square w-32 -rotate-3" />
    <div className="flex max-w-prose flex-col items-start gap-3">
      <Title level={2} size="title">
        {title}
      </Title>
      <Text>{text}</Text>
      {action}
    </div>
  </div>
);

export default EmptyState;
