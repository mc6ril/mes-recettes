import type { ReactNode } from 'react';
import { cx } from '@/ui/design-system/cx';

type TextVariant = 'body' | 'muted' | 'caption' | 'strong';

const VARIANTS: Record<TextVariant, string> = {
  body: 'text-ink-body',
  muted: 'text-ink-muted',
  caption: 'text-caption text-ink-muted',
  strong: 'font-semibold text-ink',
};

type TextProps = {
  children: ReactNode;
  variant?: TextVariant;
  as?: 'p' | 'span' | 'div';
  className?: string;
};

const Text = ({ children, variant = 'body', as: Tag = 'p', className }: TextProps) => (
  <Tag className={cx(VARIANTS[variant], className)}>{children}</Tag>
);

export default Text;
