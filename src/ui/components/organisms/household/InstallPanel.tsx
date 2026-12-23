import { Download } from 'lucide-react';
import { useAppInstall } from '@/hooks/useAppInstall';
import Button from '@/ui/components/atoms/Button';
import Text from '@/ui/components/atoms/Text';
import { INSTALL_LABELS } from '@/ui/labels/install';

const InstallPanel = () => {
  const { state, install } = useAppInstall();
  return (
    <>
      {state === 'ready' && (
        <Button variant="primary" icon={Download} onClick={() => void install()}>
          Installer l’app
        </Button>
      )}
      <Text live>{INSTALL_LABELS[state]}</Text>
    </>
  );
};

export default InstallPanel;
