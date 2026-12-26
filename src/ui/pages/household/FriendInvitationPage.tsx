import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useContainer } from '@/hooks/app/useContainer';
import { useToast } from '@/hooks/app/useReport';
import { useInvitation } from '@/hooks/household/useInvitation';
import InvitationWelcome from '@/ui/components/organisms/household/InvitationWelcome';
import { t } from '@/ui/locales/t';

import { paths } from '@/ui/routing/paths';

const FriendInvitationPage = () => {
  const { token = '' } = useParams();
  const { friends, pendingFriendInvitation } = useContainer();
  const navigate = useNavigate();
  const show = useToast();
  const useCases = useMemo(
    () => ({
      open: (link: string) => friends.open(link),
      accept: (link: string) => friends.accept(link),
    }),
    [friends],
  );
  const invitation = useInvitation(token, useCases, pendingFriendInvitation);
  const welcome = () => {
    show(t('household.invitation.befriended'));
    navigate(paths.household, { replace: true });
  };
  return (
    <InvitationWelcome
      {...invitation}
      title={(name) => t('household.invitation.friendTitle', { name })}
      text={t('household.friends.terms')}
      acceptLabel={t('household.invitation.befriend')}
      onAccepted={welcome}
      declineLabel={t('household.invitation.notNow')}
    />
  );
};

export default FriendInvitationPage;
