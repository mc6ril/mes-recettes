import type { AriaRole, ReactNode } from 'react';
import { cx } from '@/ui/design-system/cx';
import { TEXT_ROLES, TEXT_TONES, type TextRole, type TextTone } from '@/ui/design-system/typography';

type TextTag = 'p' | 'span' | 'div' | 'strong' | 's' | 'dt' | 'dd' | 'legend';

type TextProps = {
  id?: string;
  children: ReactNode;
  /** Rôle du texte ; son allure est définie dans design-system/typography.ts. */
  variant?: TextRole;
  tone?: TextTone;
  as?: TextTag;
  role?: AriaRole;
  /** Annonce les changements aux lecteurs d'écran. */
  live?: boolean;
  /** Lu par les lecteurs d'écran, invisible à l'écran. */
  hidden?: boolean;
  /** Placement seulement (marges, grille…), jamais la typographie. */
  className?: string;
};

const Text = ({
  id,
  children,
  variant = 'body',
  tone,
  as: Tag = 'p',
  role,
  live,
  hidden,
  className,
}: TextProps) => (
  <Tag
    id={id}
    role={role}
    aria-live={live ? 'polite' : undefined}
    className={cx(TEXT_ROLES[variant], tone && TEXT_TONES[tone], hidden && 'sr-only', className)}
  >
    {children}
  </Tag>
);

export default Text;
