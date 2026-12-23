import type { ReactNode } from 'react';
import { cx } from '@/ui/design-system/cx';

type TitleSize = 'hero' | 'headline' | 'title' | 'small';

const SIZES: Record<TitleSize, string> = {
  hero: 'text-hero font-extrabold leading-[0.98] tracking-tight',
  headline: 'text-headline font-extrabold leading-[1.02] tracking-tight',
  title: 'text-title font-bold leading-tight',
  small: 'text-lg font-bold leading-snug',
};

type TitleProps = { level: 1 | 2 | 3; size: TitleSize; children: ReactNode; id?: string; className?: string };

const Title = ({ level, size, children, id, className }: TitleProps) => {
  const Tag = `h${level}` as const;
  return (
    <Tag id={id} className={cx('font-display text-ink', SIZES[size], className)}>
      {children}
    </Tag>
  );
};

export default Title;
