import type { usePublicLink } from '@/hooks/recipe/usePublicLink';
import Button from '@/ui/components/atoms/action/Button';
import { Input } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';
import Modal from '@/ui/components/molecules/dialog/Modal';
import Notice from '@/ui/components/molecules/feedback/Notice';
import { t } from '@/ui/locales/t';

type PublicLinkDialogProps = Omit<ReturnType<typeof usePublicLink>, 'available'> & {
  open: boolean;
  onClose: () => void;
};

const PublicLinkDialog = ({
  open,
  onClose,
  url,
  shareable,
  sending,
  stopping,
  error,
  send,
  stop,
}: PublicLinkDialogProps) => (
  <Modal
    open={open}
    title={t('publicLink.title')}
    onClose={onClose}
    footer={
      <>
        {url && (
          <Button onClick={() => void stop()} loading={stopping} disabled={sending}>
            {t('publicLink.stop')}
          </Button>
        )}
        {shareable && (
          <Button variant="primary" onClick={() => void send()} loading={sending} disabled={stopping}>
            {url ? t('publicLink.send') : t('publicLink.create')}
          </Button>
        )}
      </>
    }
  >
    <div className="flex flex-col gap-4">
      <Text>{t('publicLink.text')}</Text>
      {url && (
        <div className="flex flex-col gap-1.5">
          <Input value={url} onChange={() => {}} label={t('publicLink.link')} />
          {shareable && <Text variant="caption">{t('publicLink.hint')}</Text>}
        </div>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  </Modal>
);

export default PublicLinkDialog;
