import { useNavigate } from 'react-router';
import type { useInvitation } from '@/hooks/useInvitation';
import Button from '@/ui/components/atoms/Button';
import PageLoader from '@/ui/components/atoms/PageLoader';
import Notice from '@/ui/components/molecules/Notice';
import WelcomeLayout from '@/ui/components/templates/WelcomeLayout';
import { errorMessage } from '@/ui/errorMessages';
import { paths } from '@/ui/routing/paths';

type InvitationWelcomeProps = ReturnType<typeof useInvitation> & {
  title: (householdName: string) => string;
  text: string;
  acceptLabel: string;
  onAccepted: () => void;
  declineLabel?: string;
};

const InvitationWelcome = ({
  invitation,
  pending,
  error,
  accept,
  title,
  text,
  acceptLabel,
  onAccepted,
  declineLabel,
}: InvitationWelcomeProps) => {
  const navigate = useNavigate();
  const home = () => navigate(paths.recipes, { replace: true });

  const confirm = async () => {
    if (await accept()) {
      onAccepted();
    }
  };

  if (!invitation) {
    return <PageLoader />;
  }
  if (!invitation.ok) {
    return (
      <WelcomeLayout title="Invitation inutilisable" text={errorMessage(invitation.error)}>
        <Button onClick={home}>Aller à mes recettes</Button>
      </WelcomeLayout>
    );
  }
  return (
    <WelcomeLayout title={title(invitation.value.householdName)} text={text}>
      {error && <Notice tone="error">{error}</Notice>}
      <Button variant="primary" onClick={() => void confirm()} loading={pending}>
        {acceptLabel}
      </Button>
      {declineLabel && <Button onClick={home}>{declineLabel}</Button>}
    </WelcomeLayout>
  );
};

export default InvitationWelcome;
