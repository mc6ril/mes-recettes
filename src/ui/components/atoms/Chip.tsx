import type { ReactNode } from 'react';
import { cx } from '@/ui/design-system/cx';

type ChipProps = { children: ReactNode; active: boolean; onClick: () => void; swatch?: ReactNode };

/** Filtre qu'on active ou retire. */
const Chip = ({ children, active, onClick, swatch }: ChipProps) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={cx(
      'inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 font-medium transition-colors',
      swatch ? 'pl-1.5' : null,
      active
        ? 'bg-ink text-page'
        : 'bg-surface text-ink-body ring-1 ring-inset ring-line hover:bg-surface-hover',
    )}
  >
    {swatch}
    {children}
  </button>
);

export default Chip;
