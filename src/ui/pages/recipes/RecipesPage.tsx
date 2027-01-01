import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router';
import { NO_FILTERS } from '@/core/domain/recipe-search/filters';
import { useBrowse, useListScroll, useVisibleRecipes } from '@/hooks/recipes/useBrowse';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import EmptyState from '@/ui/components/molecules/feedback/EmptyState';
import ImportPanel from '@/ui/components/organisms/household/ImportPanel';
import RecipeFilters from '@/ui/components/organisms/recipes/RecipeFilters';
import RecipeGrid from '@/ui/components/organisms/recipes/RecipeGrid';
import { foundLabel } from '@/ui/labels/recipe';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const RecipesPage = () => {
  const { visible, categories, sharers, mixed, hasBatchCooking, total } = useVisibleRecipes();
  const { setFilters } = useBrowse();
  const navigate = useNavigate();
  useListScroll();
  const add = () => navigate(paths.newRecipe);

  if (total === 0) {
    return (
      <EmptyState
        title={t('recipes.emptyTitle')}
        text={t('recipes.emptyText')}
        action={
          <div className="flex flex-wrap items-start gap-3">
            <ImportPanel />
            <Button icon={Plus} onClick={add}>
              {t('recipes.write')}
            </Button>
          </div>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-end justify-between gap-4">
        <Title level={1} size="hero">
          {t('recipes.title')}
        </Title>
        <Button icon={Plus} onClick={add} compact label={t('recipes.new')}>
          {t('recipes.new')}
        </Button>
      </div>
      <RecipeFilters
        categories={categories}
        sharers={sharers}
        mixed={mixed}
        hasBatchCooking={hasBatchCooking}
        visible={visible}
      />
      <Text variant="muted" live>
        {foundLabel(visible.length, total)}
      </Text>
      {visible.length > 0 ? (
        <RecipeGrid recipes={visible} />
      ) : (
        <EmptyState
          title={t('recipes.noMatchTitle')}
          text={t('recipes.noMatchText')}
          action={<Button onClick={() => setFilters(NO_FILTERS)}>{t('common.showAll')}</Button>}
        />
      )}
    </div>
  );
};

export default RecipesPage;
