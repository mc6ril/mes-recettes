import { CloudOff, RefreshCw } from 'lucide-react';
import { useAppUpdate, useSyncState } from '@/hooks/app/useSync';
import Button from '@/ui/components/atoms/action/Button';
import Callout from '@/ui/components/atoms/display/Callout';
import Text from '@/ui/components/atoms/text/Text';
import { t } from '@/ui/locales/t';

const BAND = 'flex items-center justify-center gap-3 px-4 py-2';

/** Coupure de réseau ou nouvelle version : rien à faire dans le premier cas, recharger dans le second. */
const SyncBanner = () => {
  const { online, pending } = useSyncState();
  const update = useAppUpdate();
  if (!online) {
    return (
      <Callout tone="note" shape="band" role="status" className={BAND}>
        <CloudOff className="size-4 shrink-0" aria-hidden />
        <Text variant="label" tone="inherit">
          {pending > 0 ? t('app.offlinePending') : t('app.offline')}
        </Text>
      </Callout>
    );
  }
  return update.ready ? (
    <Callout tone="accent" shape="band" role="status" className={BAND}>
      <Text variant="label" tone="inherit">
        {t('app.updateReady')}
      </Text>
      <Button icon={RefreshCw} onClick={update.apply} className="h-9">
        {t('app.update')}
      </Button>
    </Callout>
  ) : null;
};

export default SyncBanner;
