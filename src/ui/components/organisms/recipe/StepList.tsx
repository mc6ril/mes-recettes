import type { Recipe } from '@/core/recettes/model';
import Callout from '@/ui/components/atoms/Callout';
import RichText from '@/ui/components/atoms/RichText';
import Text from '@/ui/components/atoms/Text';
import Title from '@/ui/components/atoms/Title';

const StepList = ({ recipe }: { recipe: Recipe }) => (
  <div className="flex flex-col gap-8">
    {recipe.steps.length === 0 && <Text variant="muted">Aucune étape n’est notée sur la fiche.</Text>}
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
    {recipe.adaptedSteps.length > 0 && (
      <Callout as="section" tone="variant" className="flex flex-col gap-3 p-4">
        <Title level={3} size="group" tone="inherit">
          Ce qui change dans votre variante
        </Title>
        <ul className="flex flex-col gap-2">
          {recipe.adaptedSteps.map((step, index) => (
            <li key={index}>
              <RichText text={step} />
            </li>
          ))}
        </ul>
      </Callout>
    )}
  </div>
);

export default StepList;
