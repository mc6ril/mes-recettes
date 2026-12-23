import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import type { Invitation } from '@/core/foyer/model';
import type { Result } from '@/core/shared/errors';
import { useFormAction } from '@/hooks/useAuth';
import { useContainer } from '@/hooks/useContainer';
import Button from '@/ui/components/atoms/Button';
import PageLoader from '@/ui/components/atoms/PageLoader';
import Notice from '@/ui/components/molecules/Notice';
import WelcomeLayout from '@/ui/components/templates/WelcomeLayout';
import { errorMessage } from '@/ui/errorMessages';
import { paths } from '@/ui/routing/paths';

const JoinPage = () => {
  const { token = '' } = useParams();
  const { household, pendingInvitation } = useContainer();
  const navigate = useNavigate();
  const [invitation, setInvitation] = useState<Result<Invitation> | null>(null);
  const { pending, error, run } = useFormAction();
  const home = () => navigate(paths.recipes, { replace: true });

  useEffect(() => {
    let current = true;
    pendingInvitation.forget();
    void household.openInvitation(token).then((result) => current && setInvitation(result));
    return () => {
      current = false;
    };
  }, [household, pendingInvitation, token]);

  const accept = async () => {
    if (await run(() => household.accept(token))) {
      home();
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
    <WelcomeLayout
      title={`Rejoindre « ${invitation.value.householdName} »`}
      text="Tu verras toutes les recettes de ce foyer et vous partagerez la même liste de courses."
    >
      {error && <Notice tone="error">{error}</Notice>}
      <Button variant="primary" onClick={() => void accept()} loading={pending}>
        Rejoindre le foyer
      </Button>
    </WelcomeLayout>
  );
};

export default JoinPage;
