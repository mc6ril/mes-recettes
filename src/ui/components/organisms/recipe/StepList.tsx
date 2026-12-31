import type { Recipe } from '@/core/domain/recipe/model';
import RichText from '@/ui/components/atoms/text/RichText';
import Text from '@/ui/components/atoms/text/Text';
import { t } from '@/ui/locales/t';
import VariantSteps from './VariantSteps';

const StepList = ({ recipe }: { recipe: Recipe }) => (
  <div className="flex flex-col gap-8">
    {recipe.steps.length === 0 && <Text variant="muted">{t('recipe.noSteps')}</Text>}
    <ol className="flex flex-col gap-6">
      {recipe.steps.map((step, index) => (
        <li key={index} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-2">
          <Text as="span" variant="counter">
            {index + 1}
          </Text>
          <RichText text={step} />
        </li>
      ))}
    </ol>
    <VariantSteps steps={recipe.adaptedSteps} />
  </div>
);

export default StepList;
