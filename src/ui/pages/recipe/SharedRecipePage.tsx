import { Flag, Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useSharedRecipe } from '@/hooks/recipe/useSharedRecipe';
import Button from '@/ui/components/atoms/action/Button';
import Brand from '@/ui/components/atoms/display/Brand';
import PageLoader from '@/ui/components/atoms/loading/PageLoader';
import EmptyState from '@/ui/components/molecules/feedback/EmptyState';
import RecipeHeader from '@/ui/components/organisms/recipe/RecipeHeader';
import RecipeSheet from '@/ui/components/organisms/recipe/RecipeSheet';
import { errorMessage } from '@/ui/errorMessages';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const SharedRecipe = ({ token }: { token: string }) => {
  const { opened, adding, add, signal } = useSharedRecipe(token);
  const navigate = useNavigate();
  const [servings, setServings] = useState<number | null>(null);

  if (!opened) {
    return <PageLoader />;
  }
  if (!opened.ok) {
    return (
      <EmptyState
        title={t('sharedRecipe.goneTitle')}
        text={errorMessage(opened.error)}
        action={<Button onClick={() => navigate(paths.recipes)}>{t('sharedRecipe.discover')}</Button>}
      />
    );
  }
  const { recipe } = opened.value;
  return (
    <article className="flex flex-col gap-8">
      <RecipeHeader
        recipe={recipe}
        friendName={null}
        visiting
        actions={
          <Button variant="primary" icon={Plus} onClick={() => void add()} loading={adding}>
            {t('sharedRecipe.add')}
          </Button>
        }
      />
      <RecipeSheet
        recipe={recipe}
        servings={servings ?? recipe.servings ?? 1}
        onServingsChange={setServings}
      />
      <Button variant="ghost" icon={Flag} onClick={() => void signal()} className="self-start">
        {t('sharedRecipe.report')}
      </Button>
    </article>
  );
};

const SharedRecipePage = () => {
  const { token = '' } = useParams();
  return (
    <main className="page-width flex flex-col gap-6 py-6">
      <Brand />
      <SharedRecipe key={token} token={token} />
    </main>
  );
};

export default SharedRecipePage;
