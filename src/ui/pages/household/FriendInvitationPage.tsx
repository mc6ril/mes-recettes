import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useContainer } from '@/hooks/app/useContainer';
import { useToast } from '@/hooks/app/useReport';
import { useInvitation } from '@/hooks/household/useInvitation';
import InvitationWelcome from '@/ui/components/organisms/household/InvitationWelcome';
import { FRIENDSHIP_TERMS } from '@/ui/labels/friends';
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
    show('Vos deux foyers sont amis');
    navigate(paths.household, { replace: true });
  };
  return (
    <InvitationWelcome
      {...invitation}
      title={(name) => `Devenir amis avec «\u00a0${name}\u00a0»`}
      text={FRIENDSHIP_TERMS}
      acceptLabel="Devenir amis"
      onAccepted={welcome}
      declineLabel="Pas maintenant"
    />
  );
};

export default FriendInvitationPage;
