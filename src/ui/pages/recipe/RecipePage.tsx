import { Wine } from 'lucide-react';
import { useLayoutEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import type { Recipe } from '@/core/recettes/model';
import { useRecipe } from '@/hooks/app/useKitchen';
import { useRecipeOrigins } from '@/hooks/recipe/useRecipeOrigins';
import { useServings } from '@/hooks/recipe/useServings';
import Button from '@/ui/components/atoms/action/Button';
import Phrase from '@/ui/components/atoms/text/Phrase';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import EmptyState from '@/ui/components/molecules/feedback/EmptyState';
import ServingsStepper from '@/ui/components/molecules/form/ServingsStepper';
import IngredientList from '@/ui/components/organisms/recipe/IngredientList';
import RecipeActions from '@/ui/components/organisms/recipe/RecipeActions';
import RecipeHeader from '@/ui/components/organisms/recipe/RecipeHeader';
import StepList from '@/ui/components/organisms/recipe/StepList';
import { cx } from '@/ui/design-system/cx';
import { TEXT_TONES } from '@/ui/design-system/typography';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const RecipeContent = ({ recipe }: { recipe: Recipe }) => {
  const { servings, setServings, inShopping, toggleShopping, inWeek, toggleWeek } = useServings(recipe);
  const friend = useRecipeOrigins().friendOf(recipe.id);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <article className="flex flex-col gap-8">
      <RecipeHeader
        recipe={recipe}
        friendName={friend?.householdName ?? null}
        actions={
          <RecipeActions
            recipe={recipe}
            inShopping={inShopping}
            onToggleShopping={toggleShopping}
            inWeek={inWeek}
            onToggleWeek={toggleWeek}
          />
        }
      />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
        <section
          className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start"
          aria-labelledby="ingredients"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Title level={2} size="title" id="ingredients">
              {t('recipe.ingredients')}
            </Title>
            <ServingsStepper value={servings} unit={recipe.servingsUnit} onChange={setServings} />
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
    </article>
  );
};

const RecipePage = () => {
  const { id } = useParams();
  const recipe = useRecipe(id);
  const navigate = useNavigate();
  return recipe ? (
    <RecipeContent key={recipe.id} recipe={recipe} />
  ) : (
    <EmptyState
      title={t('recipe.goneTitle')}
      text={t('recipe.goneText')}
      action={<Button onClick={() => navigate(paths.recipes)}>{t('recipe.seeAll')}</Button>}
    />
  );
};

export default RecipePage;
