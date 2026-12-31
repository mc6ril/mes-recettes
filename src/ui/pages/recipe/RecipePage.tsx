import { useLayoutEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import type { Recipe } from '@/core/domain/recipe/model';
import { useRecipe } from '@/hooks/app/useKitchen';
import { useRecipeOrigins } from '@/hooks/recipe/useRecipeOrigins';
import { useServings } from '@/hooks/recipe/useServings';
import Button from '@/ui/components/atoms/action/Button';
import EmptyState from '@/ui/components/molecules/feedback/EmptyState';
import RecipeActions from '@/ui/components/organisms/recipe/RecipeActions';
import RecipeHeader from '@/ui/components/organisms/recipe/RecipeHeader';
import RecipeSheet from '@/ui/components/organisms/recipe/RecipeSheet';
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
      <RecipeSheet recipe={recipe} servings={servings} onServingsChange={setServings} />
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
