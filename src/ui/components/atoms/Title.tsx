import type { ReactNode } from 'react';
import { cx } from '@/ui/design-system/cx';
import { TEXT_TONES, type TextTone, TITLE_ROLES, type TitleRole } from '@/ui/design-system/typography';

type TitleProps = {
  /** Niveau dans le plan de la page, indépendant de la taille. */
  level: 1 | 2 | 3;
  size: TitleRole;
  tone?: TextTone;
  children: ReactNode;
  id?: string;
  /** Placement seulement (marges, largeur…), jamais la typographie. */
  className?: string;
};

const Title = ({ level, size, tone, children, id, className }: TitleProps) => {
  const Tag = `h${level}` as const;
  return (
    <Tag id={id} className={cx(TITLE_ROLES[size], tone && TEXT_TONES[tone], className)}>
      {children}
    </Tag>
  );
};

export default Title;
