import { Link2 } from 'lucide-react';
import { useState } from 'react';
import { membersOf } from '@/core/domain/household/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useHousehold } from '@/hooks/app/useKitchen';
import { useCurrentUser, useFormAction } from '@/hooks/auth/useAuth';
import { useShareLink } from '@/hooks/household/useShareLink';
import Button from '@/ui/components/atoms/action/Button';
import Phrase from '@/ui/components/atoms/text/Phrase';
import Text from '@/ui/components/atoms/text/Text';
import ConfirmDialog from '@/ui/components/molecules/dialog/ConfirmDialog';
import Notice from '@/ui/components/molecules/feedback/Notice';
import { memberLabel } from '@/ui/labels/household';
import { t } from '@/ui/locales/t';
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
  const leaving = removing === user.id;

  const invite = () =>
    run(async () => {
      const token = await useCases.invite();
      if (token.ok) {
        const url = linkTo(paths.join(token.value));
        setLink(url);
        void share(t('household.members.shareTitle', { name: household.name }), url);
      }
      return token;
    });

  return (
    <Panel title={household.name} text={t('household.members.text')}>
      <ul className="w-full">
        {membersOf(household).map(({ id, name }) => (
          <li key={id} className="flex min-h-12 items-center justify-between gap-3 border-b">
            <Text as="span" variant="label">
              {id === user.id ? (
                <Phrase
                  text={t('household.members.you', { name: memberLabel(name) })}
                  tags={{
                    muted: (content) => (
                      <Text as="span" variant="muted">
                        {content}
                      </Text>
                    ),
                  }}
                />
              ) : (
                memberLabel(name)
              )}
            </Text>
            {id !== household.ownerId && (owner || id === user.id) && (
              <Button variant="ghost" onClick={() => setRemoving(id)}>
                {id === user.id ? t('household.members.leave') : t('household.members.remove')}
              </Button>
            )}
          </li>
        ))}
      </ul>
      <Button icon={Link2} onClick={() => void invite()} loading={pending}>
        {t('household.members.invite')}
      </Button>
      {link && <InvitationLink label={t('household.members.link')} url={link} />}
      {error && <Notice tone="error">{error}</Notice>}
      <ConfirmDialog
        open={removing !== null}
        title={leaving ? t('household.members.leaveTitle') : t('household.members.removeTitle')}
        message={leaving ? t('household.members.leaveText') : t('household.members.removeText')}
        confirmLabel={leaving ? t('household.members.leaveConfirm') : t('household.members.removeConfirm')}
        onConfirm={() => void run(() => useCases.removeMember(removing ?? ''))}
        onClose={() => setRemoving(null)}
      />
    </Panel>
  );
};

export default MembersPanel;
