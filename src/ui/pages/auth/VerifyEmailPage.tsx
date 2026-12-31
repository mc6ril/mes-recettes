import { useState } from 'react';
import { useContainer } from '@/hooks/app/useContainer';
import { useCurrentUser, useFormAction } from '@/hooks/auth/useAuth';
import Button from '@/ui/components/atoms/action/Button';
import TextLink from '@/ui/components/atoms/link/TextLink';
import Notice from '@/ui/components/molecules/feedback/Notice';
import WelcomeLayout from '@/ui/components/templates/WelcomeLayout';
import { t } from '@/ui/locales/t';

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
      title={t('auth.verifyEmail.title')}
      text={
        user.email
          ? t('auth.verifyEmail.text', { email: user.email })
          : t('auth.verifyEmail.textWithoutEmail')
      }
      footer={<TextLink onClick={() => void auth.signOut()}>{t('auth.otherAccount')}</TextLink>}
    >
      {error && <Notice tone="error">{error}</Notice>}
      {resent && !error && <Notice tone="success">{t('auth.verifyEmail.resent')}</Notice>}
      <div className="flex flex-col gap-2">
        <Button
          variant="primary"
          loading={confirm.pending}
          onClick={() => void confirm.run(() => auth.confirmEmailVerified())}
        >
          {t('auth.verifyEmail.confirmed')}
        </Button>
        <Button
          variant="ghost"
          loading={resend.pending}
          onClick={async () => setResent(await resend.run(() => auth.resendEmailVerification()))}
        >
          {t('auth.verifyEmail.resend')}
        </Button>
      </div>
    </WelcomeLayout>
  );
};

export default VerifyEmailPage;
