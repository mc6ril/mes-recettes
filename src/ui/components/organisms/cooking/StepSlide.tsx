import { Timer } from 'lucide-react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { stepDurations } from '@/core/domain/recipe/steps';
import { useLanguage } from '@/hooks/app/useLanguage';
import Button from '@/ui/components/atoms/action/Button';
import RichText from '@/ui/components/atoms/text/RichText';
import { durationLabel } from '@/ui/labels/dates';
import { t } from '@/ui/locales/t';

const SWIPE_DISTANCE = 80;

type StepSlideProps = {
  step: string;
  index: number;
  /** Sens du dernier changement, pour faire glisser l'étape du bon côté. */
  direction: 1 | -1;
  onMove: (offset: 1 | -1) => void;
  onStartTimer: (minutes: number) => void;
};

const slide = {
  enter: (direction: number) => ({ x: direction * 80, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction * -80, opacity: 0 }),
};

const StepSlide = ({ step, index, direction, onMove, onStartTimer }: StepSlideProps) => {
  const onDragEnd = (_: unknown, { offset }: PanInfo) => {
    if (Math.abs(offset.x) > SWIPE_DISTANCE) {
      onMove(offset.x < 0 ? 1 : -1);
    }
  };
  const { duration } = useLanguage();
  return (
    <AnimatePresence mode="wait" custom={direction} initial={false}>
      <motion.div
        key={index}
        custom={direction}
        variants={slide}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.18 }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.35}
        dragDirectionLock
        onDragEnd={onDragEnd}
        className="flex touch-pan-y flex-col gap-6"
      >
        <RichText text={step} variant="cooking" className="whitespace-pre-line select-none" />
        <div className="flex flex-wrap gap-2">
          {stepDurations(step, duration).map((minutes) => (
            <Button key={minutes} icon={Timer} onClick={() => onStartTimer(minutes)}>
              {t('cooking.startTimer', { duration: durationLabel(minutes) })}
            </Button>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default StepSlide;
