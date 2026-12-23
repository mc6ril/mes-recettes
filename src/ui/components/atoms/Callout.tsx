import type { AriaRole, ReactNode } from 'react';
import { cx } from '@/ui/design-system/cx';
import { SURFACE_TONES, type SurfaceTone } from '@/ui/design-system/surfaces';

type CalloutProps = {
  children: ReactNode;
  tone: SurfaceTone;
  as?: 'div' | 'section';
  role?: AriaRole;
  /** `band` : bandeau pleine largeur, sans cadre. */
  shape?: 'box' | 'band';
  className?: string;
};

/** Bloc coloré qui se détache de la page. */
const Callout = ({ children, tone, as: Tag = 'div', role, shape = 'box', className }: CalloutProps) => (
  <Tag role={role} className={cx(shape === 'box' && 'rounded-md border', SURFACE_TONES[tone], className)}>
    {children}
  </Tag>
);

export default Callout;
