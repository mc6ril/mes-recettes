import { motion } from 'motion/react';

const DOTS = [0, 1, 2];

const PageLoader = ({ label = 'Chargement' }: { label?: string }) => (
  <div className="flex min-h-[60dvh] items-center justify-center gap-2" role="status" aria-label={label}>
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
