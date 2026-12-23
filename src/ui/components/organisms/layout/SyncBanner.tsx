import { CloudOff, RefreshCw } from 'lucide-react';
import { useAppUpdate, useSyncState } from '@/hooks/useSync';
import Button from '@/ui/components/atoms/Button';

/** Coupure de réseau ou nouvelle version : rien à faire dans le premier cas, recharger dans le second. */
const SyncBanner = () => {
  const { online, pending } = useSyncState();
  const update = useAppUpdate();
  if (!online) {
    return (
      <p
        role="status"
        className="flex items-center justify-center gap-2 bg-note-soft px-4 py-2 font-medium text-note"
      >
        <CloudOff className="size-4 shrink-0" aria-hidden />
        Hors ligne.{' '}
        {pending > 0 ? 'Tes modifications partiront au retour du réseau.' : 'Tout reste consultable.'}
      </p>
    );
  }
  return update.ready ? (
    <div
      role="status"
      className="flex items-center justify-center gap-3 bg-accent-soft px-4 py-1.5 font-medium text-accent"
    >
      Une nouvelle version est prête.
      <Button icon={RefreshCw} onClick={update.apply} className="h-9">
        Recharger
      </Button>
    </div>
  ) : null;
};

export default SyncBanner;
