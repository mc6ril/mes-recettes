import type { ReactNode } from 'react';
import { cx } from '@/ui/design-system/cx';
import { ACTION_TEXT } from '@/ui/design-system/typography';

type ChipProps = { children: ReactNode; active: boolean; onClick: () => void; swatch?: ReactNode };

/** Filtre qu'on active ou retire. */
const Chip = ({ children, active, onClick, swatch }: ChipProps) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={cx(
      'inline-flex h-10 max-w-full shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 transition-colors',
      ACTION_TEXT,
      swatch ? 'pl-1.5' : null,
      active
        ? 'bg-ink text-page'
        : 'bg-surface text-ink-body ring-1 ring-inset ring-line hover:bg-surface-hover',
    )}
  >
    {swatch}
    <span className="truncate">{children}</span>
  </button>
);

export default Chip;
