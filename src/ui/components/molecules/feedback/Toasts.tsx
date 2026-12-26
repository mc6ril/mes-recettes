import { CircleAlert, CircleCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Text from '@/ui/components/atoms/text/Text';
import { cx } from '@/ui/design-system/cx';
import { SURFACE_TONES } from '@/ui/design-system/surfaces';
import type { Toast } from '@/ui/providers/ToastProvider';

const Toasts = ({ toasts }: { toasts: Toast[] }) => (
  <div
    aria-live="polite"
    className="pointer-events-none fixed inset-x-0 bottom-24 z-40 flex flex-col items-center gap-2 px-4 md:bottom-8"
  >
    <AnimatePresence mode="popLayout">
      {toasts.map(({ id, tone, message }) => {
        const Icon = tone === 'error' ? CircleAlert : CircleCheck;
        return (
          <motion.div
            key={id}
            layout
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={cx(
              'flex max-w-md items-center gap-2.5 rounded-md px-4 py-3 shadow-float',
              SURFACE_TONES.dark,
            )}
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            <Text as="span" variant="label" tone="inherit">
              {message}
            </Text>
          </motion.div>
        );
      })}
    </AnimatePresence>
  </div>
);

export default Toasts;
