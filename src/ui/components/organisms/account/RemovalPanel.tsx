import { useState } from 'react';
import Button from '@/ui/components/atoms/action/Button';
import Modal from '@/ui/components/molecules/dialog/Modal';
import Panel from '@/ui/components/organisms/household/Panel';
import { t } from '@/ui/locales/t';
import RemovalForm from './RemovalForm';

const RemovalPanel = () => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Panel title={t('household.removal.title')} text={t('household.removal.text')}>
      <Button onClick={() => setOpen(true)}>{t('household.removal.open')}</Button>
      <Modal open={open} title={t('household.removal.confirmTitle')} onClose={close}>
        {open && <RemovalForm onCancel={close} />}
      </Modal>
    </Panel>
  );
};

export default RemovalPanel;
