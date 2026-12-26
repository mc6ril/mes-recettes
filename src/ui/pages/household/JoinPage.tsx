import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useContainer } from '@/hooks/app/useContainer';
import { useInvitation } from '@/hooks/household/useInvitation';
import InvitationWelcome from '@/ui/components/organisms/household/InvitationWelcome';
import { paths } from '@/ui/routing/paths';

const JoinPage = () => {
  const { token = '' } = useParams();
  const { household, pendingInvitation } = useContainer();
  const navigate = useNavigate();
  const useCases = useMemo(() => ({ open: household.openInvitation, accept: household.accept }), [household]);
  const invitation = useInvitation(token, useCases, pendingInvitation);
  return (
    <InvitationWelcome
      {...invitation}
      title={(name) => `Rejoindre « ${name} »`}
      text="Tu verras toutes les recettes de ce foyer et vous partagerez la même liste de courses."
      acceptLabel="Rejoindre le foyer"
      onAccepted={() => navigate(paths.recipes, { replace: true })}
    />
  );
};

export default JoinPage;
