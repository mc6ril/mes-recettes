import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cx } from '@/ui/design-system/cx';
import { SURFACE_TONES, type SurfaceTone } from '@/ui/design-system/surfaces';
import { BADGE_TEXT } from '@/ui/design-system/typography';

type BadgeProps = { children: ReactNode; tone: SurfaceTone; className?: string };

/** Courte mention dans un cadre : durée, variante. */
const Badge = ({ children, tone, className }: BadgeProps) => (
  <span className={cx('w-fit rounded-xs border px-2 py-0.5', BADGE_TEXT, SURFACE_TONES[tone], className)}>
    {children}
  </span>
);

type CountBadgeProps = { count: number; tone: SurfaceTone; label?: string; className?: string };

/** Pastille de nombre ; rebondit quand il change, même depuis un autre téléphone. Rien à zéro. */
export const CountBadge = ({ count, tone, label, className }: CountBadgeProps) =>
  count === 0 ? null : (
    <motion.span
      key={count}
      initial={{ scale: 1.4 }}
      animate={{ scale: 1 }}
      className={cx(
        'flex h-5.5 min-w-5.5 items-center justify-center rounded-full px-1 tabular-nums',
        BADGE_TEXT,
        SURFACE_TONES[tone],
        className,
      )}
    >
      {count}
      {label && <span className="sr-only"> {label}</span>}
    </motion.span>
  );

export default Badge;
