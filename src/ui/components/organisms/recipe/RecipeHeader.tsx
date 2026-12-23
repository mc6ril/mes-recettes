import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';
import type { Recipe } from '@/core/recettes/model';
import { seasonLabel } from '@/core/recettes/season';
import { durationLabel } from '@/core/shared/time';
import Title from '@/ui/components/atoms/Title';
import Torchon from '@/ui/components/atoms/Torchon';
import { BALANCE_LABELS, lastCookedLabel, MEAL_LABELS } from '@/ui/labels/recipe';
import { paths } from '@/ui/routing/paths';

const factsOf = (recipe: Recipe): { term: string; value: string }[] =>
  [
    { term: 'Temps', value: recipe.totalMinutes === null ? null : durationLabel(recipe.totalMinutes) },
    {
      term: 'Dont préparation',
      value: recipe.prepMinutes === null ? null : durationLabel(recipe.prepMinutes),
    },
    { term: 'Saison', value: seasonLabel(recipe.months) },
    { term: 'Repas', value: recipe.meals.map((meal) => MEAL_LABELS[meal]).join(' ou ') || null },
    { term: 'Équilibre', value: recipe.balance && BALANCE_LABELS[recipe.balance] },
    {
      term: 'Pour toute la recette',
      value: recipe.nutrition && `${recipe.nutrition.kcal} kcal, ${recipe.nutrition.protein} g de protéines`,
    },
  ].flatMap(({ term, value }) => (value ? [{ term, value }] : []));

const RecipeHeader = ({ recipe }: { recipe: Recipe }) => (
  <header className="flex flex-col gap-6">
    <div className="relative">
      <Torchon
        category={recipe.category}
        seed={recipe.id}
        transitionName="torchon"
        className="aspect-2/1 max-h-60 w-full sm:aspect-5/1"
      />
      <Link
        to={paths.recipes}
        className="absolute top-4 left-4 z-10 inline-flex h-11 items-center gap-1 rounded-full bg-surface pr-4 pl-2.5 font-medium text-ink shadow-sm"
      >
        <ChevronLeft className="size-5" aria-hidden />
        Recettes
      </Link>
    </div>
    <div className="flex flex-col gap-2">
      <Title level={1} size="headline" className="max-w-[22ch]">
        {recipe.title}
      </Title>
      <p className="text-ink-muted">{lastCookedLabel(recipe)}</p>
    </div>
    <dl className="flex flex-wrap gap-x-8 gap-y-3">
      {factsOf(recipe).map(({ term, value }) => (
        <div key={term}>
          <dt className="text-caption text-ink-muted">{term}</dt>
          <dd className="font-semibold text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  </header>
);

export default RecipeHeader;
