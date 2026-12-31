import { useNavigate, useParams } from 'react-router';
import type { RecipeForm } from '@/core/use-cases/recipe/form/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen, useRecipe } from '@/hooks/app/useKitchen';
import { useToast } from '@/hooks/app/useReport';
import { useShareable } from '@/hooks/recipe/useSharing';
import FormSection from '@/ui/components/molecules/form/FormSection';
import EditHistory from '@/ui/components/organisms/recipe/EditHistory';
import RecipeEditor from '@/ui/components/organisms/recipe/RecipeEditor';
import { t } from '@/ui/locales/t';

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
        show(t('household.friends.savedUnshared'));
      }
      navigate(paths.recipe(saved.value.id), { replace: true });
    }
    return saved;
  };

  return (
    <RecipeEditor
      title={existing ? t('recipeForm.editTitle') : t('recipeForm.newTitle')}
      existing={existing}
      known={known}
      shareable={shareable}
      onSave={save}
    >
      {existing && existing.history.length > 0 && (
        <FormSection title={t('recipeForm.history')} hint={t('recipeForm.historyHint')}>
          <EditHistory history={existing.history} />
        </FormSection>
      )}
    </RecipeEditor>
  );
};

export default RecipeFormPage;
