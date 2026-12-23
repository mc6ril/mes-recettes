import { useId } from 'react';
import type { RecipeForm } from '@/core/recettes/form';
import type { Balance, Meal } from '@/core/recettes/model';
import { MONTH_NAMES } from '@/core/recettes/season';
import { capitalize } from '@/core/shared/text';
import Chip from '@/ui/components/atoms/Chip';
import { Input, Select, Textarea } from '@/ui/components/atoms/fields';
import Text from '@/ui/components/atoms/Text';
import Field from '@/ui/components/molecules/Field';
import { MEAL_LABELS } from '@/ui/labels/recipe';
import IngredientPreview from './IngredientPreview';

const MEALS = Object.keys(MEAL_LABELS) as Meal[];

const BALANCES: { value: Balance | ''; label: string }[] = [
  { value: '', label: 'Non précisé' },
  { value: 'equilibre', label: 'Équilibrée' },
  { value: 'plaisir', label: 'Plaisir' },
  { value: 'mixte', label: 'Entre les deux' },
];

const toggled = <T,>(values: T[], value: T): T[] =>
  values.includes(value) ? values.filter((other) => other !== value) : [...values, value];

type RecipeFormFieldsProps = { form: RecipeForm; onChange: (form: RecipeForm) => void; categories: string[] };

const RecipeFormFields = ({ form, onChange, categories }: RecipeFormFieldsProps) => {
  const categoriesId = useId();
  const set =
    <K extends keyof RecipeForm>(key: K) =>
    (value: RecipeForm[K]) =>
      onChange({ ...form, [key]: value });

  return (
    <div className="flex flex-col gap-7">
      <div className="grid grid-fit-64 gap-5">
        <Field label="Titre">
          <Input value={form.title} onChange={set('title')} placeholder="Tarte aux prunes" />
        </Field>
        <Field label="Catégorie">
          <Input
            value={form.category}
            onChange={set('category')}
            list={categoriesId}
            placeholder="Desserts"
          />
        </Field>
        <datalist id={categoriesId}>
          {categories.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </div>
      <div className="grid grid-fit-40 gap-5">
        <Field label="Portions">
          <Input value={form.servings} onChange={set('servings')} inputMode="numeric" />
        </Field>
        <Field label="Comptées en">
          <Input value={form.servingsUnit} onChange={set('servingsUnit')} placeholder="personnes" />
        </Field>
        <Field label="Temps total (min)">
          <Input value={form.totalMinutes} onChange={set('totalMinutes')} inputMode="numeric" />
        </Field>
        <Field label="Dont préparation (min)">
          <Input value={form.prepMinutes} onChange={set('prepMinutes')} inputMode="numeric" />
        </Field>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Field
          label="Ingrédients"
          hint="Un par ligne, comme sur une fiche : 150 g farine, 1/2 botte de persil."
        >
          <Textarea
            value={form.ingredients}
            onChange={set('ingredients')}
            rows={8}
            placeholder={'150 g farine\n3 œufs'}
          />
        </Field>
        <IngredientPreview text={form.ingredients} />
      </div>
      <Field
        label="Étapes"
        hint="Laisse une ligne vide entre deux étapes. **Entre étoiles**, le texte passe en gras."
      >
        <Textarea
          value={form.steps}
          onChange={set('steps')}
          rows={10}
          placeholder="Préchauffez le four à 180°."
        />
      </Field>
      <fieldset className="flex flex-col gap-2">
        <Text as="legend" variant="label" className="mb-2">
          Saison (aucun mois : toute l’année)
        </Text>
        <div className="flex flex-wrap gap-2">
          {MONTH_NAMES.map((name, index) => (
            <Chip
              key={name}
              active={form.months.includes(index + 1)}
              onClick={() => set('months')(toggled(form.months, index + 1))}
            >
              {capitalize(name)}
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <Text as="legend" variant="label" className="mb-2">
          Repas
        </Text>
        <div className="flex flex-wrap gap-2">
          {MEALS.map((meal) => (
            <Chip
              key={meal}
              active={form.meals.includes(meal)}
              onClick={() => set('meals')(toggled(form.meals, meal))}
            >
              {MEAL_LABELS[meal]}
            </Chip>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-fit-64 gap-5">
        <Field label="Équilibre">
          <Select
            label="Équilibre"
            value={form.balance ?? ''}
            onChange={(value) => set('balance')(value || null)}
            options={BALANCES}
            className="w-full"
          />
        </Field>
        <Field label="Accord">
          <Input value={form.drink} onChange={set('drink')} placeholder="Un cidre brut" />
        </Field>
      </div>
    </div>
  );
};

export default RecipeFormFields;
