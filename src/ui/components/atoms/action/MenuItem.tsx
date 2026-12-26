import type { LucideIcon } from 'lucide-react';
import { cx } from '@/ui/design-system/cx';
import { ACTION_TEXT, TEXT_TONES } from '@/ui/design-system/typography';

type MenuItemProps = { label: string; icon: LucideIcon; onClick: () => void; danger?: boolean };

const MenuItem = ({ label, icon: Icon, onClick, danger = false }: MenuItemProps) => (
  <button
    type="button"
    role="menuitem"
    tabIndex={-1}
    onClick={onClick}
    className={cx(
      'flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left',
      ACTION_TEXT,
      TEXT_TONES[danger ? 'danger' : 'ink'],
      danger ? 'hover:bg-danger-soft' : 'hover:bg-surface-hover',
    )}
  >
    <Icon className="size-5 shrink-0" aria-hidden />
    {label}
  </button>
);

export default MenuItem;
