import { useState } from 'react';
import { useContainer } from '@/hooks/app/useContainer';
import { useCurrentUser, useFormAction } from '@/hooks/auth/useAuth';
import Button from '@/ui/components/atoms/action/Button';
import TextLink from '@/ui/components/atoms/link/TextLink';
import Notice from '@/ui/components/molecules/feedback/Notice';
import WelcomeLayout from '@/ui/components/templates/WelcomeLayout';

/** Affiché tant qu'un compte par e-mail n'a pas confirmé son adresse. */
const VerifyEmailPage = () => {
  const { auth } = useContainer();
  const user = useCurrentUser();
  const confirm = useFormAction();
  const resend = useFormAction();
  const [resent, setResent] = useState(false);
  const error = confirm.error ?? resend.error;

  return (
    <WelcomeLayout
      title="Confirme ton adresse"
      text={`Un lien a été envoyé à ${user.email ?? 'ton adresse'}. Ouvre-le, puis reviens ici. Regarde aussi dans les indésirables.`}
      footer={<TextLink onClick={() => void auth.signOut()}>Utiliser un autre compte</TextLink>}
    >
      {error && <Notice tone="error">{error}</Notice>}
      {resent && !error && <Notice tone="success">E-mail renvoyé.</Notice>}
      <div className="flex flex-col gap-2">
        <Button
          variant="primary"
          loading={confirm.pending}
          onClick={() => void confirm.run(auth.confirmEmailVerified)}
        >
          J’ai confirmé mon adresse
        </Button>
        <Button
          variant="ghost"
          loading={resend.pending}
          onClick={async () => setResent(await resend.run(auth.resendEmailVerification))}
        >
          Renvoyer l’e-mail
        </Button>
      </div>
    </WelcomeLayout>
  );
};

export default VerifyEmailPage;
