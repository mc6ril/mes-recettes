import { motion } from 'motion/react';
import { t } from '@/ui/locales/t';

const DOTS = [0, 1, 2];

const PageLoader = () => (
  <div
    className="flex min-h-[60dvh] items-center justify-center gap-2"
    role="status"
    aria-label={t('app.loading')}
  >
    {DOTS.map((dot) => (
      <motion.span
        key={dot}
        className="size-3 rounded-full bg-accent"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 0.7, repeat: Number.POSITIVE_INFINITY, delay: dot * 0.12 }}
      />
    ))}
  </div>
);

export default PageLoader;
