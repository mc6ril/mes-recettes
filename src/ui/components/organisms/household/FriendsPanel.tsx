import { Link2 } from 'lucide-react';
import { useState } from 'react';
import { useFriends } from '@/hooks/household/useFriends';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';
import ConfirmDialog from '@/ui/components/molecules/dialog/ConfirmDialog';
import Notice from '@/ui/components/molecules/feedback/Notice';
import { FRIENDSHIP_TERMS, receivedLabel, unsharedLabel } from '@/ui/labels/friends';
import InvitationLink from './InvitationLink';
import Panel from './Panel';

const FriendsPanel = () => {
  const { friends, unshared, link, pending, error, invite, end } = useFriends();
  const [inviting, setInviting] = useState(false);
  const [ending, setEnding] = useState<{ id: string; name: string } | null>(null);
  return (
    <Panel title="Foyers amis" text="Voyez les recettes d’un autre foyer, et partagez-lui les vôtres.">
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
                label={`Ne plus être amis avec ${name}`}
              >
                Ne plus être amis
              </Button>
            </li>
          ))}
        </ul>
      )}
      {unshared > 0 && <Text variant="caption">{unsharedLabel(unshared)}</Text>}
      <Button icon={Link2} onClick={() => setInviting(true)} loading={pending}>
        Inviter un foyer
      </Button>
      {link && <InvitationLink label="Lien pour devenir amis" url={link} />}
      {error && <Notice tone="error">{error}</Notice>}
      <ConfirmDialog
        open={inviting}
        title="Inviter un foyer ami"
        message={FRIENDSHIP_TERMS}
        confirmLabel="Créer le lien"
        tone="primary"
        onConfirm={() => void invite()}
        onClose={() => setInviting(false)}
      />
      <ConfirmDialog
        open={ending !== null}
        title="Ne plus être amis ?"
        message={`Les recettes de « ${ending?.name ?? ''} » disparaîtront de chez vous, et les vôtres de chez eux. Les copies modifiées restent.`}
        confirmLabel="Ne plus être amis"
        onConfirm={() => void end(ending?.id ?? '')}
        onClose={() => setEnding(null)}
      />
    </Panel>
  );
};

export default FriendsPanel;
