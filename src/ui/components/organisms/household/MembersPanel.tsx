import { Link2 } from 'lucide-react';
import { useState } from 'react';
import { membersOf } from '@/core/foyer/model';
import { useCurrentUser, useFormAction } from '@/hooks/useAuth';
import { useContainer } from '@/hooks/useContainer';
import { useHousehold } from '@/hooks/useKitchen';
import { useToast } from '@/hooks/useReport';
import Button from '@/ui/components/atoms/Button';
import { Input } from '@/ui/components/atoms/fields';
import Text from '@/ui/components/atoms/Text';
import ConfirmDialog from '@/ui/components/molecules/ConfirmDialog';
import Notice from '@/ui/components/molecules/Notice';
import { paths } from '@/ui/routing/paths';
import Panel from './Panel';

const linkOf = (token: string): string => `${window.location.origin}/#${paths.join(token)}`;

const MembersPanel = () => {
  const { household: useCases, links } = useContainer();
  const household = useHousehold();
  const user = useCurrentUser();
  const show = useToast();
  const { pending, error, run } = useFormAction();
  const [link, setLink] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const owner = household.ownerId === user.id;

  const share = async (url: string) => {
    if ((await links.share({ title: `Rejoins « ${household.name} » sur Mes recettes`, url })) === 'copied') {
      show('Lien copié');
    }
  };

  const invite = () =>
    run(async () => {
      const token = await useCases.invite();
      if (token.ok) {
        const url = linkOf(token.value);
        setLink(url);
        void share(url);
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
      {link && (
        <div className="flex w-full flex-col gap-1.5">
          <Input value={link} onChange={() => {}} label="Lien d’invitation" />
          <Text variant="caption">Ce lien sert une seule fois et reste valable sept jours.</Text>
        </div>
      )}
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
