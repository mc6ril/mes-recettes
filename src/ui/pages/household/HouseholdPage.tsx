import { LogOut } from 'lucide-react';
import type { ThemePreference } from '@/core/shared/ports';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useTheme } from '@/hooks/app/useTheme';
import { useCurrentUser, useFormAction } from '@/hooks/auth/useAuth';
import Button from '@/ui/components/atoms/action/Button';
import Segmented from '@/ui/components/atoms/action/Segmented';
import TextLink from '@/ui/components/atoms/link/TextLink';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import Notice from '@/ui/components/molecules/feedback/Notice';
import BaseAdoptionPanel from '@/ui/components/organisms/household/BaseAdoptionPanel';
import ExportPanel from '@/ui/components/organisms/household/ExportPanel';
import FriendsPanel from '@/ui/components/organisms/household/FriendsPanel';
import HiddenRecipesPanel from '@/ui/components/organisms/household/HiddenRecipesPanel';
import ImportPanel from '@/ui/components/organisms/household/ImportPanel';
import InstallPanel from '@/ui/components/organisms/household/InstallPanel';
import MembersPanel from '@/ui/components/organisms/household/MembersPanel';
import Panel from '@/ui/components/organisms/household/Panel';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const THEMES: ThemePreference[] = ['auto', 'light', 'dark'];

const HouseholdPage = () => {
  const { auth } = useContainer();
  const user = useCurrentUser();
  const { admin } = useKitchen();
  const { theme, setTheme } = useTheme();
  const { pending, error, run } = useFormAction();
  return (
    <div className="flex flex-col">
      <Title level={1} size="hero" className="pb-8">
        {t('household.title')}
      </Title>
      <MembersPanel />
      <FriendsPanel />
      <Panel title={t('household.backup.title')} text={t('household.backup.text')}>
        <ExportPanel />
      </Panel>
      <Panel title={t('household.import.title')} text={t('household.import.text')}>
        <ImportPanel replaceable />
      </Panel>
      <BaseAdoptionPanel />
      <HiddenRecipesPanel />
      {admin && (
        <Panel title={t('commonBook.title')} text={t('commonBook.text')}>
          <TextLink to={paths.base}>{t('commonBook.manage')}</TextLink>
        </Panel>
      )}
      <Panel title={t('household.install.title')} text={t('household.install.text')}>
        <InstallPanel />
      </Panel>
      <Panel title={t('household.appearance.title')} text={t('household.appearance.text')}>
        <Segmented
          label={t('household.appearance.title')}
          value={theme}
          onChange={setTheme}
          options={THEMES.map((value) => ({ value, label: t(`household.appearance.themes.${value}`) }))}
        />
      </Panel>
      <Panel title={t('household.account.title')}>
        <Text>{user.email}</Text>
        <Button icon={LogOut} onClick={() => void run(auth.signOut)} loading={pending}>
          {t('household.account.signOut')}
        </Button>
        {error && <Notice tone="error">{error}</Notice>}
        <Text variant="caption">{t('household.account.version', { version: __APP_VERSION__ })}</Text>
      </Panel>
    </div>
  );
};

export default HouseholdPage;
