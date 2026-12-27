import { motion } from 'motion/react';
import { useId } from 'react';
import { cx } from '@/ui/design-system/cx';
import { ACTION_TEXT } from '@/ui/design-system/typography';

type SegmentedProps<T extends string> = {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
};

const Segmented = <T extends string>({ label, value, onChange, options }: SegmentedProps<T>) => {
  const id = useId();
  return (
    <fieldset className="inline-flex rounded-md bg-surface-sunken p-1">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cx(
            'relative min-h-9 rounded-sm px-3.5',
            ACTION_TEXT,
            option.value === value ? 'text-ink' : 'text-ink-muted',
          )}
        >
          {option.value === value && (
            <motion.span
              layoutId={id}
              layoutDependency={value}
              className="absolute inset-0 rounded-sm bg-surface shadow-xs"
            />
          )}
          <span className="relative">{option.label}</span>
        </button>
      ))}
    </fieldset>
  );
};

export default Segmented;
