import { CircleAlert, CircleCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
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
          <motion.p
            key={id}
            layout
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex max-w-md items-center gap-2.5 rounded-md bg-ink px-4 py-3 font-medium text-page shadow-float"
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            {message}
          </motion.p>
        );
      })}
    </AnimatePresence>
  </div>
);

export default Toasts;
