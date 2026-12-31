import { lazy, type ReactNode, Suspense } from 'react';
import type { Recipe } from '@/core/domain/recipe/model';
import Torchon from '@/ui/components/atoms/display/Torchon';
import BackLink from '@/ui/components/atoms/link/BackLink';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import { durationLabel, seasonLabel } from '@/ui/labels/dates';
import { lastEditLabel } from '@/ui/labels/history';
import { lastCookedLabel, mealsLabel } from '@/ui/labels/recipe';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const NutritionOverview = lazy(() => import('./NutritionOverview'));

const factsOf = (recipe: Recipe): { term: string; value: string }[] =>
  [
    {
      term: t('recipe.time'),
      value: recipe.totalMinutes === null ? null : durationLabel(recipe.totalMinutes),
    },
    {
      term: t('recipe.prepTime'),
      value: recipe.prepMinutes === null ? null : durationLabel(recipe.prepMinutes),
    },
    { term: t('recipe.season'), value: seasonLabel(recipe.months) },
    { term: t('recipe.meals'), value: mealsLabel(recipe.meals) || null },
    { term: t('recipe.balance'), value: recipe.balance && t(`recipe.balances.${recipe.balance}`) },
  ].flatMap(({ term, value }) => (value ? [{ term, value }] : []));

type RecipeHeaderProps = {
  recipe: Recipe;
  friendName: string | null;
  actions: ReactNode;
  visiting?: boolean;
};

const RecipeHeader = ({ recipe, friendName, actions, visiting = false }: RecipeHeaderProps) => {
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
        {!visiting && (
          <BackLink to={paths.recipes} className="absolute top-4 left-4 z-10">
            {t('recipe.back')}
          </BackLink>
        )}
      </div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
        <div className="flex flex-col gap-2">
          <Title level={1} size="headline" className="max-w-[22ch]">
            {recipe.title}
          </Title>
          {friendName && <Text variant="label">{t('recipe.sharedBy', { name: friendName })}</Text>}
          {!visiting && <Text variant="muted">{lastCookedLabel(recipe)}</Text>}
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
