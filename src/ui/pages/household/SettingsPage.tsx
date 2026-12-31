import { LogOut } from 'lucide-react';
import type { ThemePreference } from '@/core/domain/device/interface';
import { useContainer } from '@/hooks/app/useContainer';
import { useTheme } from '@/hooks/app/useTheme';
import { useCurrentUser, useFormAction } from '@/hooks/auth/useAuth';
import Button from '@/ui/components/atoms/action/Button';
import Segmented from '@/ui/components/atoms/action/Segmented';
import Text from '@/ui/components/atoms/text/Text';
import Notice from '@/ui/components/molecules/feedback/Notice';
import PasswordPanel from '@/ui/components/organisms/account/PasswordPanel';
import RemovalPanel from '@/ui/components/organisms/account/RemovalPanel';
import InstallPanel from '@/ui/components/organisms/household/InstallPanel';
import Panel from '@/ui/components/organisms/household/Panel';
import { t } from '@/ui/locales/t';

const THEMES: ThemePreference[] = ['auto', 'light', 'dark'];

const SettingsPage = () => {
  const { auth } = useContainer();
  const user = useCurrentUser();
  const { theme, setTheme } = useTheme();
  const { pending, error, run } = useFormAction();
  return (
    <>
      <Panel title={t('household.account.title')}>
        <Text>{user.email}</Text>
        <Button icon={LogOut} onClick={() => void run(() => auth.signOut())} loading={pending}>
          {t('household.account.signOut')}
        </Button>
        {error && <Notice tone="error">{error}</Notice>}
      </Panel>
      <PasswordPanel />
      <Panel title={t('household.appearance.title')} text={t('household.appearance.text')}>
        <Segmented
          label={t('household.appearance.title')}
          value={theme}
          onChange={setTheme}
          options={THEMES.map((value) => ({ value, label: t(`household.appearance.themes.${value}`) }))}
        />
      </Panel>
      <Panel title={t('household.install.title')} text={t('household.install.text')}>
        <InstallPanel />
      </Panel>
      <RemovalPanel />
      <Text variant="caption" className="border-t pt-4">
        {t('household.account.version', { version: __APP_VERSION__ })}
      </Text>
    </>
  );
};

export default SettingsPage;
