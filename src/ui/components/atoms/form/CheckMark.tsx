import { motion } from 'motion/react';
import { cx } from '@/ui/design-system/cx';

/** Case à cocher dessinée ; l'élément interactif est son parent. */
const CheckMark = ({ checked }: { checked: boolean }) => (
  <span
    aria-hidden
    className={cx(
      'flex size-6 shrink-0 items-center justify-center rounded-sm border-2 transition-colors',
      checked ? 'border-accent bg-accent text-inverse' : 'border-line-strong bg-surface',
    )}
  >
    <svg viewBox="0 0 16 16" className="size-4 fill-none stroke-current" aria-hidden>
      <motion.path
        d="M3 8.5 6.5 12 13 4.5"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
        transition={{ duration: 0.22 }}
      />
    </svg>
  </span>
);

export default CheckMark;
