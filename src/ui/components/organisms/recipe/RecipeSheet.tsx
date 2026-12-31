import { Wine } from 'lucide-react';
import type { Recipe } from '@/core/domain/recipe/model';
import Phrase from '@/ui/components/atoms/text/Phrase';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import ServingsStepper from '@/ui/components/molecules/form/ServingsStepper';
import { cx } from '@/ui/design-system/cx';
import { TEXT_TONES } from '@/ui/design-system/typography';
import { t } from '@/ui/locales/t';
import IngredientList from './IngredientList';
import StepList from './StepList';

type RecipeSheetProps = { recipe: Recipe; servings: number; onServingsChange: (servings: number) => void };

const RecipeSheet = ({ recipe, servings, onServingsChange }: RecipeSheetProps) => (
  <div className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
    <section className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-labelledby="ingredients">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Title level={2} size="title" id="ingredients">
          {t('recipe.ingredients')}
        </Title>
        <ServingsStepper value={servings} unit={recipe.servingsUnit} onChange={onServingsChange} />
      </div>
      <IngredientList recipe={recipe} servings={servings} />
    </section>
    <section className="flex flex-col gap-5" aria-labelledby="preparation">
      <Title level={2} size="title" id="preparation">
        {t('recipe.steps')}
      </Title>
      <StepList recipe={recipe} />
      {recipe.drink && (
        <div className="mt-2 flex gap-3 border-t pt-5">
          <Wine className={cx('mt-0.5 size-5 shrink-0', TEXT_TONES.danger)} aria-hidden />
          <Text variant="reading">
            <Phrase
              text={t('recipe.drink', { drink: recipe.drink })}
              tags={{
                label: (content) => (
                  <Text as="strong" variant="strong">
                    {content}
                  </Text>
                ),
              }}
            />
          </Text>
        </div>
      )}
    </section>
  </div>
);

export default RecipeSheet;
