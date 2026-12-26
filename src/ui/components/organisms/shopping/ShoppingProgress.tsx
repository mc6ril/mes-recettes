import { motion } from 'motion/react';
import { useState } from 'react';
import { useContainer } from '@/hooks/app/useContainer';
import { useReport } from '@/hooks/app/useReport';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';
import ConfirmDialog from '@/ui/components/molecules/dialog/ConfirmDialog';
import { SHOPPING_MESSAGES } from '@/ui/labels/shopping';

type ShoppingProgressProps = { done: number; total: number };

/** Avancement, toujours visible en haut de l'écran pendant les courses. */
const ShoppingProgress = ({ done, total }: ShoppingProgressProps) => {
  const { shopping } = useContainer();
  const report = useReport();
  const [confirming, setConfirming] = useState(false);
  const finished = total > 0 && done === total;
  const finish = () => report(shopping.finish(), SHOPPING_MESSAGES.finished);

  return (
    <div className="sticky top-0 z-20 -mx-4 flex items-center gap-4 bg-page/95 px-4 py-3 md:top-16">
      <div className="flex flex-1 flex-col gap-1.5">
        <Text variant="label" live className="tabular-nums">
          {finished ? 'Tout y est !' : `${done} sur ${total} dans le panier`}
        </Text>
        <div
          role="progressbar"
          aria-label="Avancement des courses"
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
        Terminer
      </Button>
      <ConfirmDialog
        open={confirming}
        title="Terminer les courses ?"
        message={`Il reste ${total - done} article(s) à prendre. La liste sera vidée pour tout le foyer.`}
        confirmLabel="Vider la liste"
        onConfirm={finish}
        onClose={() => setConfirming(false)}
      />
    </div>
  );
};

export default ShoppingProgress;
