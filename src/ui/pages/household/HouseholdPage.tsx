import { Suspense } from 'react';
import { Outlet } from 'react-router';
import PageLoader from '@/ui/components/atoms/loading/PageLoader';
import Title from '@/ui/components/atoms/text/Title';
import HouseholdTabs from '@/ui/components/organisms/household/HouseholdTabs';
import { t } from '@/ui/locales/t';

const HouseholdPage = () => (
  <div className="flex flex-col">
    <Title level={1} size="hero" className="pb-5">
      {t('household.title')}
    </Title>
    <HouseholdTabs />
    <Suspense fallback={<PageLoader />}>
      <Outlet />
    </Suspense>
  </div>
);

export default HouseholdPage;
