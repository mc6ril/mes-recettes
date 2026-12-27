import { useFriendRequests } from '@/hooks/household/useFriendRequests';
import SectionTabs from '@/ui/components/molecules/navigation/SectionTabs';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const HouseholdTabs = () => {
  const { received } = useFriendRequests();
  const pending = {
    count: received.length,
    label: t('household.requests.pending', { count: received.length }),
  };
  return (
    <SectionTabs
      label={t('household.tabs.label')}
      tabs={[
        { to: paths.household, label: t('household.tabs.members') },
        { to: paths.friends, label: t('household.tabs.friends'), badge: pending },
        { to: paths.book, label: t('household.tabs.book') },
        { to: paths.settings, label: t('household.tabs.settings') },
      ]}
    />
  );
};

export default HouseholdTabs;
