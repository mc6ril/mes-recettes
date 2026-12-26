import { Loader2 } from 'lucide-react';
import type { ComponentType, ReactNode } from 'react';
import { cx } from '@/ui/design-system/cx';
import { ACTION_TEXT } from '@/ui/design-system/typography';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'note';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-inverse hover:bg-accent-hover',
  secondary: 'bg-surface text-ink ring-1 ring-inset ring-line-strong hover:bg-surface-hover',
  ghost: 'text-ink-body hover:bg-surface-sunken hover:text-ink',
  danger: 'bg-danger text-inverse hover:opacity-90',
  /** Notes à lire. */
  note: 'bg-note-soft text-note ring-1 ring-inset ring-note-line hover:brightness-97',
};

type ButtonProps = {
  children?: ReactNode;
  onClick?: () => void;
  variant?: ButtonVariant;
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  type?: 'button' | 'submit';
  disabled?: boolean;
  loading?: boolean;
  autoFocus?: boolean;
  pressed?: boolean;
  /** Nom accessible, obligatoire pour un bouton réduit à son icône. */
  label?: string;
  /** Faux quand l'appelant affiche sa propre explication au survol. */
  nativeTooltip?: boolean;
  /** Identifiant du menu que le bouton ouvre. */
  menuId?: string;
  expanded?: boolean;
  /** Sur téléphone, seule l'icône reste ; le nom accessible vient de `label`. */
  compact?: boolean;
  className?: string;
};

const Button = ({
  children,
  onClick,
  variant = 'secondary',
  icon: Icon,
  type = 'button',
  disabled,
  loading = false,
  autoFocus,
  pressed,
  label,
  nativeTooltip = true,
  menuId,
  expanded,
  compact = false,
  className,
}: ButtonProps) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled || loading}
    // biome-ignore lint/a11y/noAutofocus: action sûre d'une fenêtre qui s'ouvre.
    autoFocus={autoFocus}
    aria-busy={loading || undefined}
    aria-pressed={pressed}
    aria-label={label}
    title={children || !nativeTooltip ? undefined : label}
    popoverTarget={menuId}
    aria-haspopup={menuId ? 'menu' : undefined}
    aria-expanded={expanded}
    className={cx(
      'inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md px-4 transition-[background-color,scale] active:scale-97 disabled:cursor-not-allowed disabled:opacity-55',
      ACTION_TEXT,
      !children && 'w-11 px-0',
      compact && 'max-sm:w-11 max-sm:px-0',
      VARIANTS[variant],
      className,
    )}
  >
    {loading ? (
      <Loader2 className="size-5 animate-spin" aria-hidden />
    ) : (
      Icon && <Icon className="size-5" aria-hidden />
    )}
    {compact ? <span className="max-sm:hidden">{children}</span> : children}
  </button>
);

export default Button;
