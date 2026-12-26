import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router';
import { NO_FILTERS } from '@/core/recettes/filters';
import { useBrowse, useListScroll, useVisibleRecipes } from '@/hooks/recipes/useBrowse';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import EmptyState from '@/ui/components/molecules/feedback/EmptyState';
import ImportPanel from '@/ui/components/organisms/household/ImportPanel';
import RecipeFilters from '@/ui/components/organisms/recipes/RecipeFilters';
import RecipeGrid from '@/ui/components/organisms/recipes/RecipeGrid';
import { foundLabel } from '@/ui/labels/recipe';
import { paths } from '@/ui/routing/paths';

const RecipesPage = () => {
  const { visible, categories, sharers, total } = useVisibleRecipes();
  const { setFilters } = useBrowse();
  const navigate = useNavigate();
  useListScroll();
  const add = () => navigate(paths.newRecipe);

  if (total === 0) {
    return (
      <EmptyState
        title="Votre carnet est vide"
        text="Importe le fichier recettes.json pour retrouver toutes vos fiches, ou écris une première recette."
        action={
          <div className="flex flex-wrap items-start gap-3">
            <ImportPanel />
            <Button icon={Plus} onClick={add}>
              Écrire une recette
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
          On mange quoi ?
        </Title>
        <Button icon={Plus} onClick={add} compact label="Nouvelle recette">
          Nouvelle recette
        </Button>
      </div>
      <RecipeFilters categories={categories} sharers={sharers} visible={visible} />
      <Text variant="muted" live>
        {foundLabel(visible.length, total)}
      </Text>
      {visible.length > 0 ? (
        <RecipeGrid recipes={visible} />
      ) : (
        <EmptyState
          title="Aucune recette ne correspond"
          text="Essaie un autre mot, ou retire un filtre."
          action={<Button onClick={() => setFilters(NO_FILTERS)}>Tout afficher</Button>}
        />
      )}
    </div>
  );
};

export default RecipesPage;
