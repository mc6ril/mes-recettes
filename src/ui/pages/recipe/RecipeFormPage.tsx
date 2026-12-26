import { useNavigate, useParams } from 'react-router';
import type { RecipeForm } from '@/core/recettes/form';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen, useRecipe } from '@/hooks/app/useKitchen';
import { useToast } from '@/hooks/app/useReport';
import { useShareable } from '@/hooks/recipe/useSharing';
import FormSection from '@/ui/components/molecules/form/FormSection';
import EditHistory from '@/ui/components/organisms/recipe/EditHistory';
import RecipeEditor from '@/ui/components/organisms/recipe/RecipeEditor';
import { UNSHARED_MESSAGE } from '@/ui/labels/friends';
import { paths } from '@/ui/routing/paths';

const RecipeFormPage = () => {
  const { id } = useParams();
  const existing = useRecipe(id);
  const { recipes } = useContainer();
  const known = useKitchen().recipes;
  const shareable = useShareable(existing);
  const show = useToast();
  const navigate = useNavigate();

  const save = async (form: RecipeForm) => {
    const saved = recipes.save(form, existing?.id ?? null);
    if (saved.ok) {
      if (saved.value.unshared) {
        show(UNSHARED_MESSAGE);
      }
      navigate(paths.recipe(saved.value.id), { replace: true });
    }
    return saved;
  };

  return (
    <RecipeEditor
      title={existing ? 'Modifier la recette' : 'Nouvelle recette'}
      existing={existing}
      known={known}
      shareable={shareable}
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
