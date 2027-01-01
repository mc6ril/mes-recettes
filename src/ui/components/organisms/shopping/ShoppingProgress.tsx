import { motion } from 'motion/react';
import { useState } from 'react';
import type { ExtraItem, ShoppingList } from '@/core/domain/shopping/model';
import { missingExtras } from '@/core/domain/shopping/shoppingList';
import { useContainer } from '@/hooks/app/useContainer';
import { useReport } from '@/hooks/app/useReport';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';
import Modal from '@/ui/components/molecules/dialog/Modal';
import { t } from '@/ui/locales/t';

/** Avancement, toujours visible en haut de l'écran pendant les courses. */
const ShoppingProgress = ({ list }: { list: ShoppingList }) => {
  const { done, total } = list;
  const { shopping } = useContainer();
  const report = useReport();
  const [confirming, setConfirming] = useState(false);
  const finished = total > 0 && done === total;
  const finish = (kept: ExtraItem[], message: string) => {
    setConfirming(false);
    report(shopping.finish(kept), message);
  };
  const clear = () => finish([], t('shopping.cleared'));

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
        onClick={done === total ? clear : () => setConfirming(true)}
      >
        {t('shopping.finish')}
      </Button>
      <Modal
        open={confirming}
        title={t('shopping.finishTitle')}
        onClose={() => setConfirming(false)}
        footer={
          <>
            <Button onClick={clear}>{t('shopping.clear')}</Button>
            <Button
              variant="primary"
              autoFocus
              onClick={() => finish(missingExtras(list), t('shopping.missingKept'))}
            >
              {t('shopping.keepMissing', { count: total - done })}
            </Button>
          </>
        }
      >
        <Text>{t('shopping.finishText', { count: total - done })}</Text>
      </Modal>
    </div>
  );
};

export default ShoppingProgress;
