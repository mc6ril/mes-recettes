import { lazy, type ReactNode, Suspense } from 'react';
import type { Recipe } from '@/core/recettes/model';
import { seasonLabel } from '@/core/recettes/season';
import { durationLabel } from '@/core/shared/time';
import Torchon from '@/ui/components/atoms/display/Torchon';
import BackLink from '@/ui/components/atoms/link/BackLink';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import { lastEditLabel } from '@/ui/labels/history';
import { BALANCE_LABELS, lastCookedLabel, MEAL_LABELS } from '@/ui/labels/recipe';
import { paths } from '@/ui/routing/paths';

const NutritionOverview = lazy(() => import('./NutritionOverview'));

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
  ].flatMap(({ term, value }) => (value ? [{ term, value }] : []));

type RecipeHeaderProps = { recipe: Recipe; friendName: string | null; actions: ReactNode };

const RecipeHeader = ({ recipe, friendName, actions }: RecipeHeaderProps) => {
  const lastEdit = recipe.history.at(-1);
  return (
    <header className="flex flex-col gap-6">
      <div className="relative">
        <Torchon
          category={recipe.category}
          seed={recipe.id}
          transitionName="torchon"
          className="aspect-2/1 max-h-60 w-full sm:aspect-5/1"
        />
        <BackLink to={paths.recipes} className="absolute top-4 left-4 z-10">
          Recettes
        </BackLink>
      </div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
        <div className="flex flex-col gap-2">
          <Title level={1} size="headline" className="max-w-[22ch]">
            {recipe.title}
          </Title>
          {friendName && <Text variant="label">Partagée par {friendName}</Text>}
          <Text variant="muted">{lastCookedLabel(recipe)}</Text>
          {lastEdit && <Text variant="caption">{lastEditLabel(lastEdit)}</Text>}
        </div>
        {actions}
      </div>
      <div className="min-h-18 max-w-xl">
        <Suspense>
          <NutritionOverview recipe={recipe} />
        </Suspense>
      </div>
      <dl className="flex flex-wrap gap-x-8 gap-y-3">
        {factsOf(recipe).map(({ term, value }) => (
          <div key={term}>
            <Text as="dt" variant="caption">
              {term}
            </Text>
            <Text as="dd" variant="value">
              {value}
            </Text>
          </div>
        ))}
      </dl>
    </header>
  );
};

export default RecipeHeader;
