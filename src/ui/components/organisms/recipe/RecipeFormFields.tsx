import { type ReactNode, useId } from 'react';
import type { Balance } from '@/core/domain/recipe/model';
import type { RecipeForm } from '@/core/use-cases/recipe/form/model';
import Chip from '@/ui/components/atoms/action/Chip';
import Checkbox from '@/ui/components/atoms/form/Checkbox';
import { Input, Select, Textarea } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';
import Field from '@/ui/components/molecules/form/Field';
import FormSection from '@/ui/components/molecules/form/FormSection';
import { MONTHS, monthLabel } from '@/ui/labels/dates';
import { BALANCES, MEALS } from '@/ui/labels/recipe';
import { capitalize } from '@/ui/labels/text';
import { t } from '@/ui/locales/t';
import IngredientEditor from './IngredientEditor';

const balanceOptions = (): { value: Balance | ''; label: string }[] => [
  { value: '', label: t('recipeForm.balanceNone') },
  ...BALANCES.map((value) => ({ value, label: t(`recipe.balances.${value}`) })),
];

const toggled = <T,>(values: T[], value: T): T[] =>
  values.includes(value) ? values.filter((other) => other !== value) : [...values, value];

type RecipeFormFieldsProps = {
  form: RecipeForm;
  onChange: (form: RecipeForm) => void;
  categories: string[];
  withVariant: boolean;
  /** Affiché à côté des ingrédients. */
  aside: ReactNode;
};

const RecipeFormFields = ({ form, onChange, categories, withVariant, aside }: RecipeFormFieldsProps) => {
  const categoriesId = useId();
  const set =
    <K extends keyof RecipeForm>(key: K) =>
    (value: RecipeForm[K]) =>
      onChange({ ...form, [key]: value });

  return (
    <div className="flex flex-col gap-10">
      <FormSection title={t('recipeForm.main')}>
        <div className="flex max-w-3xl flex-col gap-6">
          <div className="grid grid-fit-64 gap-5">
            <Field label={t('recipeForm.title')}>
              <Input
                value={form.title}
                onChange={set('title')}
                placeholder={t('recipeForm.titlePlaceholder')}
              />
            </Field>
            <Field label={t('recipeForm.category')}>
              <Input
                value={form.category}
                onChange={set('category')}
                list={categoriesId}
                placeholder={t('recipeForm.categoryPlaceholder')}
              />
            </Field>
            <datalist id={categoriesId}>
              {categories.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>
          <div className="grid grid-fit-40 gap-5">
            <Field label={t('recipeForm.servings')}>
              <Input value={form.servings} onChange={set('servings')} inputMode="numeric" />
            </Field>
            <Field label={t('recipeForm.servingsUnit')}>
              <Input
                value={form.servingsUnit}
                onChange={set('servingsUnit')}
                placeholder={t('recipeForm.servingsUnitPlaceholder')}
              />
            </Field>
            <Field label={t('recipeForm.totalTime')}>
              <Input value={form.totalMinutes} onChange={set('totalMinutes')} inputMode="numeric" />
            </Field>
            <Field label={t('recipeForm.prepTime')}>
              <Input value={form.prepMinutes} onChange={set('prepMinutes')} inputMode="numeric" />
            </Field>
          </div>
        </div>
      </FormSection>
      <FormSection title={t('recipeForm.ingredients')} hint={t('recipeForm.ingredientsHint')}>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
          <IngredientEditor rows={form.ingredients} onChange={set('ingredients')} withVariant={withVariant} />
          {aside}
        </div>
      </FormSection>
      <FormSection title={t('recipeForm.steps')}>
        <div className="max-w-3xl">
          <Field label={t('recipeForm.stepsField')} hint={t('recipeForm.stepsHint')}>
            <Textarea
              value={form.steps}
              onChange={set('steps')}
              rows={10}
              placeholder={t('recipeForm.stepsPlaceholder')}
            />
          </Field>
        </div>
      </FormSection>
      {withVariant && (
        <FormSection title={t('recipeForm.variant')} hint={t('recipeForm.variantHint')}>
          <div className="max-w-3xl">
            <Field label={t('recipeForm.variantSteps')} hint={t('recipeForm.variantStepsHint')}>
              <Textarea
                value={form.adaptedSteps}
                onChange={set('adaptedSteps')}
                rows={4}
                placeholder={t('recipeForm.variantStepsPlaceholder')}
              />
            </Field>
          </div>
        </FormSection>
      )}
      <FormSection title={t('recipeForm.details')}>
        <div className="flex max-w-3xl flex-col gap-7">
          <fieldset className="flex flex-col gap-2">
            <Text as="legend" variant="label" className="mb-2">
              {t('recipeForm.season')}
            </Text>
            <div className="flex flex-wrap gap-2">
              {MONTHS.map((month) => (
                <Chip
                  key={month}
                  active={form.months.includes(month)}
                  onClick={() => set('months')(toggled(form.months, month))}
                >
                  {capitalize(monthLabel(month))}
                </Chip>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <Text as="legend" variant="label" className="mb-2">
              {t('recipeForm.meals')}
            </Text>
            <div className="flex flex-wrap gap-2">
              {MEALS.map((meal) => (
                <Chip
                  key={meal}
                  active={form.meals.includes(meal)}
                  onClick={() => set('meals')(toggled(form.meals, meal))}
                >
                  {t(`recipe.mealNames.${meal}`)}
                </Chip>
              ))}
            </div>
          </fieldset>
          <Checkbox
            label={t('recipeForm.batchCooking')}
            checked={form.batchCooking}
            onChange={set('batchCooking')}
          />
          <div className="grid grid-fit-64 gap-5">
            <Field label={t('recipeForm.balance')}>
              <Select
                label={t('recipeForm.balance')}
                value={form.balance ?? ''}
                onChange={(value) => set('balance')(value || null)}
                options={balanceOptions()}
                className="w-full"
              />
            </Field>
            <Field label={t('recipeForm.drink')}>
              <Input
                value={form.drink}
                onChange={set('drink')}
                placeholder={t('recipeForm.drinkPlaceholder')}
              />
            </Field>
          </div>
        </div>
      </FormSection>
    </div>
  );
};

export default RecipeFormFields;
