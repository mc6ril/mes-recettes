import { Suspense } from 'react';
import { Outlet } from 'react-router';
import PageLoader from '@/ui/components/atoms/loading/PageLoader';
import SectionTabs, { type SectionTab } from '@/ui/components/molecules/navigation/SectionTabs';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const TABS: SectionTab[] = [
  { to: paths.recipes, label: t('recipes.tabs.all') },
  { to: paths.ingredients, label: t('recipes.tabs.ingredients') },
];

const RecipesSection = () => (
  <div className="flex flex-col gap-6">
    <SectionTabs label={t('recipes.tabs.label')} tabs={TABS} />
    <Suspense fallback={<PageLoader />}>
      <Outlet />
    </Suspense>
  </div>
);

export default RecipesSection;
