import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useContainer } from '@/hooks/app/useContainer';
import { useInvitation } from '@/hooks/household/useInvitation';
import InvitationWelcome from '@/ui/components/organisms/household/InvitationWelcome';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const JoinPage = () => {
  const { token = '' } = useParams();
  const { household, pendingInvitation } = useContainer();
  const navigate = useNavigate();
  const useCases = useMemo(
    () => ({
      open: (link: string) => household.openInvitation(link),
      accept: (link: string) => household.accept(link),
    }),
    [household],
  );
  const invitation = useInvitation(token, useCases, pendingInvitation);
  return (
    <InvitationWelcome
      {...invitation}
      title={(name) => t('household.invitation.joinTitle', { name })}
      text={t('household.invitation.joinText')}
      acceptLabel={t('household.invitation.join')}
      onAccepted={() => navigate(paths.recipes, { replace: true })}
    />
  );
};

export default JoinPage;
