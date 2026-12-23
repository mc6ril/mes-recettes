import { Minus, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { formatQuantity } from '@/core/shared/quantity';
import { servingsLabel } from '@/ui/labels/recipe';

type ServingsStepperProps = {
  value: number;
  unit: string;
  onChange: (value: number) => void;
  /** Recette concernée, pour distinguer plusieurs compteurs à l'écran. */
  context?: string;
};

const BUTTON =
  'flex size-10 items-center justify-center rounded-full text-ink hover:bg-surface-sunken disabled:opacity-35 active:scale-92 transition-[background-color,scale]';

const ServingsStepper = ({ value, unit, onChange, context }: ServingsStepperProps) => {
  const suffix = context ? ` pour ${context}` : '';
  return (
    <div className="inline-flex items-center rounded-full bg-surface p-0.5 ring-1 ring-inset ring-line-strong">
      <button
        type="button"
        className={BUTTON}
        disabled={value <= 1}
        onClick={() => onChange(Math.max(1, value - 1))}
        aria-label={`Moins de portions${suffix}`}
      >
        <Minus className="size-4" aria-hidden />
      </button>
      <span className="min-w-20 whitespace-nowrap px-1 text-center font-medium text-ink" aria-live="polite">
        <motion.span
          key={value}
          className="inline-block tabular-nums"
          initial={{ y: -8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.16 }}
        >
          {formatQuantity(value)}
        </motion.span>{' '}
        {servingsLabel(value, unit)}
      </span>
      <button
        type="button"
        className={BUTTON}
        disabled={value >= 100}
        onClick={() => onChange(value + 1)}
        aria-label={`Plus de portions${suffix}`}
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
};

export default ServingsStepper;
