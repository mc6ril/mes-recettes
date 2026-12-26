import { Download } from 'lucide-react';
import { useAppInstall } from '@/hooks/app/useAppInstall';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';
import { t } from '@/ui/locales/t';

const InstallPanel = () => {
  const { state, install } = useAppInstall();
  return (
    <>
      {state === 'ready' && (
        <Button variant="primary" icon={Download} onClick={() => void install()}>
          {t('household.install.submit')}
        </Button>
      )}
      <Text live>{t(`household.install.states.${state}`)}</Text>
    </>
  );
};

export default InstallPanel;
