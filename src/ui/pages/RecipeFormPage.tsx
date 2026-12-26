import { useNavigate, useParams } from 'react-router';
import type { RecipeForm } from '@/core/recettes/form';
import { useContainer } from '@/hooks/useContainer';
import { useKitchen, useRecipe } from '@/hooks/useKitchen';
import FormSection from '@/ui/components/molecules/FormSection';
import EditHistory from '@/ui/components/organisms/recipe/EditHistory';
import RecipeEditor from '@/ui/components/organisms/recipe/RecipeEditor';
import { paths } from '@/ui/routing/paths';

const RecipeFormPage = () => {
  const { id } = useParams();
  const existing = useRecipe(id);
  const { recipes } = useContainer();
  const known = useKitchen().recipes;
  const navigate = useNavigate();

  const save = async (form: RecipeForm) => {
    const saved = recipes.save(form, existing?.id ?? null);
    if (saved.ok) {
      navigate(paths.recipe(saved.value.id), { replace: true });
    }
    return saved;
  };

  return (
    <RecipeEditor
      title={existing ? 'Modifier la recette' : 'Nouvelle recette'}
      existing={existing}
      known={known}
      onSave={save}
    >
      {existing && existing.history.length > 0 && (
        <FormSection title="Historique" hint="Qui a changé quoi, du plus récent au plus ancien.">
          <EditHistory history={existing.history} />
        </FormSection>
      )}
    </RecipeEditor>
  );
};

export default RecipeFormPage;
