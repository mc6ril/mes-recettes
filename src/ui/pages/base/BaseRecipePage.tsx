import { useLayoutEffect } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import type { RecipeForm } from '@/core/recettes/form';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useReport } from '@/hooks/app/useReport';
import RecipeEditor from '@/ui/components/organisms/recipe/RecipeEditor';
import { paths } from '@/ui/routing/paths';

const BaseRecipePage = () => {
  const { id } = useParams();
  const { base: useCases } = useContainer();
  const { base } = useKitchen();
  const navigate = useNavigate();
  const report = useReport();
  const existing = base.find((recipe) => recipe.id === id);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (!existing) {
    return <Navigate to={paths.base} replace />;
  }

  const save = async (form: RecipeForm) => {
    const saved = await useCases.save(form, existing.id);
    if (saved.ok) {
      report(saved, 'Base commune mise à jour');
      navigate(-1);
    }
    return saved;
  };

  return (
    <RecipeEditor
      title="Modifier l’originale"
      hint="Tous les foyers qui suivent la base recevront cette version. Ceux qui ont leur propre version la gardent."
      existing={existing}
      known={base}
      withVariant={false}
      onSave={save}
    />
  );
};

export default BaseRecipePage;
