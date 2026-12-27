import { KeyRound } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/app/useReport';
import { useCurrentUser } from '@/hooks/auth/useAuth';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';
import Modal from '@/ui/components/molecules/dialog/Modal';
import Panel from '@/ui/components/organisms/household/Panel';
import { t } from '@/ui/locales/t';
import PasswordForm from './PasswordForm';

const PasswordPanel = () => {
  const { hasPassword } = useCurrentUser();
  const show = useToast();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);
  const changed = () => {
    close();
    show(t('household.password.changed'));
  };

  return (
    <Panel title={t('household.password.title')}>
      {hasPassword ? (
        <Button icon={KeyRound} onClick={() => setOpen(true)}>
          {t('household.password.change')}
        </Button>
      ) : (
        <Text>{t('household.password.google')}</Text>
      )}
      <Modal open={open} title={t('household.password.change')} onClose={close}>
        {open && <PasswordForm onChanged={changed} />}
      </Modal>
    </Panel>
  );
};

export default PasswordPanel;
