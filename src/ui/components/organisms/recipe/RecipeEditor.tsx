import { type FormEvent, type ReactNode, useState } from 'react';
import { useNavigate } from 'react-router';
import type { Recipe } from '@/core/domain/recipe/model';
import { categoriesOf } from '@/core/domain/recipe-search/filters';
import type { Result } from '@/core/shared/errors';
import { emptyForm, type RecipeForm } from '@/core/use-cases/recipe/form/model';
import { toForm } from '@/core/use-cases/recipe/form/toForm';
import { useLanguage } from '@/hooks/app/useLanguage';
import { useFormAction } from '@/hooks/auth/useAuth';
import { useDraftNutrition } from '@/hooks/nutrition/useNutrition';
import Button from '@/ui/components/atoms/action/Button';
import Checkbox from '@/ui/components/atoms/form/Checkbox';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import Notice from '@/ui/components/molecules/feedback/Notice';
import FormSection from '@/ui/components/molecules/form/FormSection';
import { t } from '@/ui/locales/t';
import DraftNutrition from './DraftNutrition';
import RecipeFormFields from './RecipeFormFields';

type RecipeEditorProps = {
  title: string;
  hint?: string;
  existing: Recipe | null;
  known: Recipe[];
  withVariant?: boolean;
  shareable?: boolean;
  onSave: (form: RecipeForm) => Promise<Result<unknown>>;
  children?: ReactNode;
};

const RecipeEditor = ({
  title,
  hint,
  existing,
  known,
  withVariant = true,
  shareable = false,
  onSave,
  children,
}: RecipeEditorProps) => {
  const navigate = useNavigate();
  const { reader, words, compare } = useLanguage();
  const [form, setForm] = useState(() => (existing ? toForm(existing, reader) : emptyForm(words)));
  const nutrition = useDraftNutrition(form, existing);
  const { pending, error, run } = useFormAction();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void run(() => onSave(form));
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-10" noValidate>
      <div className="flex flex-col gap-2">
        <Title level={1} size="headline">
          {title}
        </Title>
        {hint && <Text variant="muted">{hint}</Text>}
      </div>
      <RecipeFormFields
        form={form}
        onChange={setForm}
        categories={categoriesOf(known, compare).map(({ name }) => name)}
        withVariant={withVariant}
        aside={<DraftNutrition {...nutrition} servingsUnit={form.servingsUnit} />}
      />
      {shareable && (
        <FormSection title={t('recipeForm.sharing')} hint={t('recipeForm.sharingHint')}>
          <Checkbox
            label={t('recipeForm.keepPrivate')}
            checked={form.keepPrivate}
            onChange={(keepPrivate) => setForm({ ...form, keepPrivate })}
          />
        </FormSection>
      )}
      {children}
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-3 border-t pt-8">
        <Button type="submit" variant="primary" loading={pending}>
          {t('recipeForm.save')}
        </Button>
        <Button onClick={() => navigate(-1)}>{t('common.cancel')}</Button>
      </div>
    </form>
  );
};

export default RecipeEditor;
