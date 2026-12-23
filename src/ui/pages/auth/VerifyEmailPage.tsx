import { useState } from 'react';
import { useCurrentUser, useFormAction } from '@/hooks/useAuth';
import { useContainer } from '@/hooks/useContainer';
import Button from '@/ui/components/atoms/Button';
import Notice from '@/ui/components/molecules/Notice';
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
      footer={
        <button
          type="button"
          className="font-medium text-accent hover:underline"
          onClick={() => void auth.signOut()}
        >
          Utiliser un autre compte
        </button>
      }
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
