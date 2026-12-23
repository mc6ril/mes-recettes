import { BellRing, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { clockLabel } from '@/core/shared/time';
import type { Timer } from '@/hooks/useTimers';
import { cx } from '@/ui/design-system/cx';

type TimerBarProps = { timers: (Timer & { left: number })[]; onStop: (id: number) => void };

const TimerBar = ({ timers, onStop }: TimerBarProps) => (
  <ul className="flex flex-wrap gap-2" aria-label="Minuteurs">
    <AnimatePresence>
      {timers.map(({ id, step, left, rung }) => (
        <motion.li
          key={id}
          layout
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className={cx(
            'flex items-center gap-2 rounded-full py-1 pr-1 pl-4 font-medium',
            rung ? 'bg-accent text-inverse' : 'bg-surface text-ink ring-1 ring-inset ring-line',
          )}
        >
          {rung ? <BellRing className="size-4" aria-hidden /> : null}
          <span className="tabular-nums">{rung ? 'C’est prêt' : clockLabel(left)}</span>
          <span className={rung ? undefined : 'text-ink-muted'}>étape {step + 1}</span>
          <button
            type="button"
            onClick={() => onStop(id)}
            aria-label={`Arrêter le minuteur de l’étape ${step + 1}`}
            className="flex size-9 items-center justify-center rounded-full hover:bg-black/10"
          >
            <X className="size-4" aria-hidden />
          </button>
        </motion.li>
      ))}
    </AnimatePresence>
  </ul>
);

export default TimerBar;
