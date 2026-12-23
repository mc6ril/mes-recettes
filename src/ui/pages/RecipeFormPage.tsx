import { type FormEvent, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { categoriesOf } from '@/core/recettes/filters';
import { emptyForm, toForm } from '@/core/recettes/form';
import { useContainer } from '@/hooks/useContainer';
import { useKitchen, useRecipe } from '@/hooks/useKitchen';
import { useDraftNutrition } from '@/hooks/useNutrition';
import Button from '@/ui/components/atoms/Button';
import Title from '@/ui/components/atoms/Title';
import FormSection from '@/ui/components/molecules/FormSection';
import Notice from '@/ui/components/molecules/Notice';
import DraftNutrition from '@/ui/components/organisms/recipe/DraftNutrition';
import EditHistory from '@/ui/components/organisms/recipe/EditHistory';
import RecipeFormFields from '@/ui/components/organisms/recipe/RecipeFormFields';
import { errorMessage } from '@/ui/errorMessages';
import { paths } from '@/ui/routing/paths';

const RecipeFormPage = () => {
  const { id } = useParams();
  const existing = useRecipe(id);
  const { recipes } = useContainer();
  const known = useKitchen().recipes;
  const navigate = useNavigate();
  const [form, setForm] = useState(() => (existing ? toForm(existing) : emptyForm()));
  const nutrition = useDraftNutrition(form, existing);
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const saved = recipes.save(form, existing?.id ?? null);
    if (saved.ok) {
      navigate(paths.recipe(saved.value), { replace: true });
    } else {
      setError(errorMessage(saved.error));
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-10" noValidate>
      <Title level={1} size="headline">
        {existing ? 'Modifier la recette' : 'Nouvelle recette'}
      </Title>
      <RecipeFormFields
        form={form}
        onChange={setForm}
        categories={categoriesOf(known).map(({ name }) => name)}
        aside={<DraftNutrition {...nutrition} servingsUnit={form.servingsUnit} />}
      />
      {existing && existing.history.length > 0 && (
        <FormSection title="Historique" hint="Qui a changé quoi, du plus récent au plus ancien.">
          <EditHistory history={existing.history} />
        </FormSection>
      )}
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-3 border-t pt-8">
        <Button type="submit" variant="primary">
          Enregistrer la recette
        </Button>
        <Button onClick={() => navigate(-1)}>Annuler</Button>
      </div>
    </form>
  );
};

export default RecipeFormPage;
