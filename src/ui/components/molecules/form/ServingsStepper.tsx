import { Minus, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { formatQuantity } from '@/core/shared/quantity';
import IconButton from '@/ui/components/atoms/action/IconButton';
import Text from '@/ui/components/atoms/text/Text';
import { servingsLabel } from '@/ui/labels/recipe';
import { t } from '@/ui/locales/t';

type ServingsStepperProps = {
  value: number;
  unit: string;
  onChange: (value: number) => void;
  /** Recette concernée, pour distinguer plusieurs compteurs à l'écran. */
  context?: string;
};

const ServingsStepper = ({ value, unit, onChange, context }: ServingsStepperProps) => {
  const fewer = context ? t('recipe.fewerServingsOf', { title: context }) : t('recipe.fewerServings');
  const more = context ? t('recipe.moreServingsOf', { title: context }) : t('recipe.moreServings');
  return (
    <div className="inline-flex items-center rounded-full bg-surface p-0.5 ring-1 ring-inset ring-line-strong">
      <IconButton
        icon={Minus}
        label={fewer}
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        small
      />
      <Text as="span" variant="label" live className="min-w-20 whitespace-nowrap px-1 text-center">
        <motion.span
          key={value}
          className="inline-block tabular-nums"
          initial={{ y: -8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.16 }}
        >
          {formatQuantity(value)}
        </motion.span>{' '}
        {servingsLabel(value, unit)}
      </Text>
      <IconButton
        icon={Plus}
        label={more}
        onClick={() => onChange(value + 1)}
        disabled={value >= 100}
        small
      />
    </div>
  );
};

export default ServingsStepper;
