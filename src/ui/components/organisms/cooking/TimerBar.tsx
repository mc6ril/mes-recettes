import { BellRing, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { clockLabel } from '@/core/shared/time';
import type { Timer } from '@/hooks/cooking/useTimers';
import IconButton from '@/ui/components/atoms/action/IconButton';
import Text from '@/ui/components/atoms/text/Text';
import { cx } from '@/ui/design-system/cx';
import { SURFACE_TONES } from '@/ui/design-system/surfaces';
import { t } from '@/ui/locales/t';

type TimerBarProps = { timers: (Timer & { left: number })[]; onStop: (id: number) => void };

const TimerBar = ({ timers, onStop }: TimerBarProps) => (
  <ul className="flex flex-wrap gap-2" aria-label={t('cooking.timers')}>
    <AnimatePresence>
      {timers.map(({ id, step, left, rung }) => (
        <motion.li
          key={id}
          layout
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className={cx(
            'flex items-center gap-2 rounded-full border py-1 pr-1 pl-4',
            SURFACE_TONES[rung ? 'accentSolid' : 'neutral'],
          )}
        >
          {rung ? <BellRing className="size-4" aria-hidden /> : null}
          <Text as="span" variant="value" tone="inherit">
            {rung ? t('cooking.timerDone') : clockLabel(left)}
          </Text>
          <Text as="span" variant="muted" tone={rung ? 'inherit' : undefined}>
            {t('cooking.timerStep', { step: step + 1 })}
          </Text>
          <IconButton
            icon={X}
            label={t('cooking.stopTimer', { step: step + 1 })}
            variant="inherit"
            onClick={() => onStop(id)}
            small
          />
        </motion.li>
      ))}
    </AnimatePresence>
  </ul>
);

export default TimerBar;
