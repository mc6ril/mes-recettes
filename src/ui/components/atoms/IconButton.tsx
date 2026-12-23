import type { LucideIcon } from 'lucide-react';
import { cx } from '@/ui/design-system/cx';

const VARIANTS = {
  /** Sur la page, sans fond. */
  plain: 'text-ink-muted hover:text-ink',
  /** Dans un élément coloré : reprend sa couleur. */
  inherit: 'text-inherit hover:bg-black/10',
  /** Posé sur un torchon. */
  floating: 'bg-surface text-ink shadow-sm hover:bg-accent-soft',
  floatingActive: 'bg-accent text-inverse shadow-sm',
};

type IconButtonProps = {
  icon: LucideIcon;
  /** Nom accessible : l'icône seule ne dit rien à un lecteur d'écran. */
  label: string;
  onClick: () => void;
  variant?: keyof typeof VARIANTS;
  disabled?: boolean;
  pressed?: boolean;
  expanded?: boolean;
  small?: boolean;
  className?: string;
};

const IconButton = ({
  icon: Icon,
  label,
  onClick,
  variant = 'plain',
  disabled,
  pressed,
  expanded,
  small = false,
  className,
}: IconButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    aria-pressed={pressed}
    aria-expanded={expanded}
    className={cx(
      'flex size-11 shrink-0 items-center justify-center rounded-full transition-[background-color,color,scale] active:scale-90 disabled:opacity-35',
      small && 'size-10',
      VARIANTS[variant],
      className,
    )}
  >
    <Icon
      className={cx('size-5 transition-transform', small && 'size-4', expanded && 'rotate-180')}
      aria-hidden
    />
  </button>
);

export default IconButton;
