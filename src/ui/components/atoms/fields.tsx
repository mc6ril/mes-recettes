import { ChevronDown, Eye, EyeOff } from 'lucide-react';
import { type HTMLInputAutoCompleteAttribute, type ReactNode, useState } from 'react';
import { cx } from '@/ui/design-system/cx';

const CONTROL =
  'w-full rounded-md border border-line-strong bg-surface px-3.5 text-ink placeholder:text-ink-muted focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent/40';

type InputProps = {
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'search' | 'password';
  placeholder?: string;
  autoComplete?: HTMLInputAutoCompleteAttribute;
  inputMode?: 'numeric' | 'email' | 'search';
  enterKeyHint?: 'done' | 'search' | 'next';
  list?: string;
  label?: string;
  required?: boolean;
  className?: string;
};

export const Input = ({ value, onChange, type = 'text', label, className, ...rest }: InputProps) => (
  <input
    {...rest}
    type={type}
    value={value}
    aria-label={label}
    onChange={(event) => onChange(event.target.value)}
    className={cx(CONTROL, 'h-11', className)}
  />
);

export const PasswordInput = (props: Omit<InputProps, 'type'>) => {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <span className="relative block">
      <Input {...props} type={visible ? 'text' : 'password'} className="pr-12" />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-md text-ink-muted hover:text-ink"
      >
        <Icon className="size-5" aria-hidden />
      </button>
    </span>
  );
};

type TextareaProps = {
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  label?: string;
};

export const Textarea = ({ value, onChange, rows = 4, placeholder, label }: TextareaProps) => (
  <textarea
    value={value}
    rows={rows}
    placeholder={placeholder}
    aria-label={label}
    onChange={(event) => onChange(event.target.value)}
    className={cx(CONTROL, 'field-sizing-content min-h-24 resize-y py-2.5 leading-relaxed')}
  />
);

type SelectProps<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  label: string;
  icon?: ReactNode;
  className?: string;
};

export const Select = <T extends string>({
  value,
  onChange,
  options,
  label,
  icon,
  className,
}: SelectProps<T>) => (
  <span className={cx('relative inline-flex items-center', className)}>
    {icon && <span className="pointer-events-none absolute left-3 text-ink-muted">{icon}</span>}
    <select
      value={value}
      aria-label={label}
      onChange={(event) => onChange(event.target.value as T)}
      className={cx(CONTROL, 'h-11 appearance-none pr-10 font-medium', icon ? 'pl-10' : null)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
    <ChevronDown className="pointer-events-none absolute right-3 size-4 text-ink-muted" aria-hidden />
  </span>
);
