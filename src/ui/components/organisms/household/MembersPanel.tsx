import { Link2 } from 'lucide-react';
import { useState } from 'react';
import { membersOf } from '@/core/foyer/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useHousehold } from '@/hooks/app/useKitchen';
import { useCurrentUser, useFormAction } from '@/hooks/auth/useAuth';
import { useShareLink } from '@/hooks/household/useShareLink';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';
import ConfirmDialog from '@/ui/components/molecules/dialog/ConfirmDialog';
import Notice from '@/ui/components/molecules/feedback/Notice';
import { linkTo, paths } from '@/ui/routing/paths';
import InvitationLink from './InvitationLink';
import Panel from './Panel';

const MembersPanel = () => {
  const { household: useCases } = useContainer();
  const household = useHousehold();
  const user = useCurrentUser();
  const share = useShareLink();
  const { pending, error, run } = useFormAction();
  const [link, setLink] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const owner = household.ownerId === user.id;

  const invite = () =>
    run(async () => {
      const token = await useCases.invite();
      if (token.ok) {
        const url = linkTo(paths.join(token.value));
        setLink(url);
        void share(`Rejoins « ${household.name} » sur Mes recettes`, url);
      }
      return token;
    });

  return (
    <Panel title={household.name} text="Tous les membres voient et modifient les recettes et les courses.">
      <ul className="w-full">
        {membersOf(household).map(({ id, name }) => (
          <li key={id} className="flex min-h-12 items-center justify-between gap-3 border-b">
            <Text as="span" variant="label">
              {name}
              {id === user.id && (
                <Text as="span" variant="muted">
                  {' '}
                  (toi)
                </Text>
              )}
            </Text>
            {id !== household.ownerId && (owner || id === user.id) && (
              <Button variant="ghost" onClick={() => setRemoving(id)}>
                {id === user.id ? 'Quitter' : 'Retirer'}
              </Button>
            )}
          </li>
        ))}
      </ul>
      <Button icon={Link2} onClick={() => void invite()} loading={pending}>
        Inviter quelqu’un
      </Button>
      {link && <InvitationLink label="Lien d’invitation" url={link} />}
      {error && <Notice tone="error">{error}</Notice>}
      <ConfirmDialog
        open={removing !== null}
        title={removing === user.id ? 'Quitter ce foyer ?' : 'Retirer ce membre ?'}
        message="Les recettes restent dans le foyer. Il faudra une nouvelle invitation pour revenir."
        confirmLabel={removing === user.id ? 'Quitter le foyer' : 'Retirer du foyer'}
        onConfirm={() => void run(() => useCases.removeMember(removing ?? ''))}
        onClose={() => setRemoving(null)}
      />
    </Panel>
  );
};

export default MembersPanel;
