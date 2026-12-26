import type { ReactNode } from 'react';
import Text from '@/ui/components/atoms/text/Text';

type BaseRecipeRowProps = { title: string; category: string; children: ReactNode };

const BaseRecipeRow = ({ title, category, children }: BaseRecipeRowProps) => (
  <li className="flex items-center justify-between gap-3 border-b py-2">
    <div className="min-w-0">
      <Text variant="label">{title}</Text>
      <Text variant="caption">{category}</Text>
    </div>
    <div className="flex shrink-0">{children}</div>
  </li>
);

export default BaseRecipeRow;
