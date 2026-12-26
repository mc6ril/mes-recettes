import { Link2 } from 'lucide-react';
import { useState } from 'react';
import { useFriends } from '@/hooks/household/useFriends';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';
import ConfirmDialog from '@/ui/components/molecules/dialog/ConfirmDialog';
import Notice from '@/ui/components/molecules/feedback/Notice';
import { receivedLabel } from '@/ui/labels/friends';
import { t } from '@/ui/locales/t';
import InvitationLink from './InvitationLink';
import Panel from './Panel';

const FriendsPanel = () => {
  const { friends, unshared, link, pending, error, invite, end } = useFriends();
  const [inviting, setInviting] = useState(false);
  const [ending, setEnding] = useState<{ id: string; name: string } | null>(null);
  return (
    <Panel title={t('household.friends.title')} text={t('household.friends.text')}>
      {friends.length > 0 && (
        <ul className="w-full">
          {friends.map(({ id, name, count }) => (
            <li key={id} className="flex min-h-12 items-center justify-between gap-3 border-b py-2">
              <div className="flex min-w-0 flex-col wrap-anywhere">
                <Text as="span" variant="label">
                  {name}
                </Text>
                <Text as="span" variant="caption">
                  {receivedLabel(count)}
                </Text>
              </div>
              <Button
                variant="ghost"
                onClick={() => setEnding({ id, name })}
                label={t('household.friends.endWith', { name })}
              >
                {t('household.friends.end')}
              </Button>
            </li>
          ))}
        </ul>
      )}
      {unshared > 0 && <Text variant="caption">{t('household.friends.unshared', { count: unshared })}</Text>}
      <Button icon={Link2} onClick={() => setInviting(true)} loading={pending}>
        {t('household.friends.invite')}
      </Button>
      {link && <InvitationLink label={t('household.friends.link')} url={link} />}
      {error && <Notice tone="error">{error}</Notice>}
      <ConfirmDialog
        open={inviting}
        title={t('household.friends.inviteTitle')}
        message={t('household.friends.terms')}
        confirmLabel={t('household.friends.createLink')}
        tone="primary"
        onConfirm={() => void invite()}
        onClose={() => setInviting(false)}
      />
      <ConfirmDialog
        open={ending !== null}
        title={t('household.friends.endTitle')}
        message={t('household.friends.endText', { name: ending?.name ?? '' })}
        confirmLabel={t('household.friends.end')}
        onConfirm={() => void end(ending?.id ?? '')}
        onClose={() => setEnding(null)}
      />
    </Panel>
  );
};

export default FriendsPanel;
