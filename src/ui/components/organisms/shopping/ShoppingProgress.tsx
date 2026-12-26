import { motion } from 'motion/react';
import { useState } from 'react';
import { useContainer } from '@/hooks/app/useContainer';
import { useReport } from '@/hooks/app/useReport';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';
import ConfirmDialog from '@/ui/components/molecules/dialog/ConfirmDialog';
import { t } from '@/ui/locales/t';

type ShoppingProgressProps = { done: number; total: number };

/** Avancement, toujours visible en haut de l'écran pendant les courses. */
const ShoppingProgress = ({ done, total }: ShoppingProgressProps) => {
  const { shopping } = useContainer();
  const report = useReport();
  const [confirming, setConfirming] = useState(false);
  const finished = total > 0 && done === total;
  const finish = () => report(shopping.finish(), t('shopping.cleared'));

  return (
    <div className="sticky top-0 z-20 -mx-4 flex items-center gap-4 bg-page/95 px-4 py-3 md:top-16">
      <div className="flex flex-1 flex-col gap-1.5">
        <Text variant="label" live className="tabular-nums">
          {finished ? t('shopping.complete') : t('shopping.progress', { done, total })}
        </Text>
        <div
          role="progressbar"
          aria-label={t('shopping.progressLabel')}
          aria-valuenow={done}
          aria-valuemin={0}
          aria-valuemax={total}
          className="h-2 overflow-hidden rounded-full bg-surface-sunken ring-1 ring-inset ring-line"
        >
          <motion.div
            className="h-full origin-left rounded-full bg-accent"
            initial={false}
            animate={{ scaleX: total === 0 ? 0 : done / total }}
            transition={{ type: 'spring', stiffness: 160, damping: 22 }}
          />
        </div>
      </div>
      <Button
        variant={finished ? 'primary' : 'secondary'}
        onClick={finished ? finish : () => setConfirming(true)}
      >
        {t('shopping.finish')}
      </Button>
      <ConfirmDialog
        open={confirming}
        title={t('shopping.finishTitle')}
        message={t('shopping.finishText', { count: total - done })}
        confirmLabel={t('shopping.clear')}
        onConfirm={finish}
        onClose={() => setConfirming(false)}
      />
    </div>
  );
};

export default ShoppingProgress;
