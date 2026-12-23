import { Timer } from 'lucide-react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { stepDurations } from '@/core/recettes/cooking';
import { durationLabel } from '@/core/shared/time';
import Button from '@/ui/components/atoms/Button';
import RichText from '@/ui/components/organisms/recipe/RichText';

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
        <RichText text={step} className="max-w-[34ch] text-step leading-snug text-ink select-none" />
        <div className="flex flex-wrap gap-2">
          {stepDurations(step).map((minutes) => (
            <Button key={minutes} icon={Timer} onClick={() => onStartTimer(minutes)}>
              Lancer {durationLabel(minutes)}
            </Button>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default StepSlide;
