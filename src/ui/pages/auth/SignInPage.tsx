import { type FormEvent, useState } from 'react';
import { useContainer } from '@/hooks/app/useContainer';
import { useAuthState, useFormAction } from '@/hooks/auth/useAuth';
import Button from '@/ui/components/atoms/action/Button';
import { Input, PasswordInput } from '@/ui/components/atoms/form/fields';
import TextLink from '@/ui/components/atoms/link/TextLink';
import Phrase from '@/ui/components/atoms/text/Phrase';
import Text from '@/ui/components/atoms/text/Text';
import GoogleButton from '@/ui/components/molecules/action/GoogleButton';
import Notice from '@/ui/components/molecules/feedback/Notice';
import Field from '@/ui/components/molecules/form/Field';
import WelcomeLayout from '@/ui/components/templates/WelcomeLayout';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const SignInPage = () => {
  const { auth, googleMode } = useContainer();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const form = useFormAction();
  const google = useFormAction(useAuthState().error);
  const busy = form.pending || google.pending;
  const error = form.error ?? google.error;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void form.run(() => auth.signIn({ email, password }));
  };

  return (
    <WelcomeLayout
      title={t('auth.signIn.title')}
      text={t('auth.signIn.text')}
      footer={
        <Phrase
          text={t('auth.signIn.noAccount')}
          tags={{ link: (content) => <TextLink to={paths.signUp}>{content}</TextLink> }}
        />
      }
    >
      {googleMode === 'unavailable' ? (
        <Text>{t('auth.signIn.googleElsewhere')}</Text>
      ) : (
        <GoogleButton
          onClick={() => void google.run(() => auth.signInWithGoogle())}
          loading={google.pending}
          disabled={busy}
        />
      )}
      <form className="flex flex-col gap-4 border-t pt-6" onSubmit={submit} noValidate>
        <Field label={t('auth.email')}>
          <Input
            type="email"
            value={email}
            onChange={setEmail}
            autoComplete="username"
            placeholder={t('auth.emailPlaceholder')}
          />
        </Field>
        <Field label={t('auth.password')}>
          <PasswordInput value={password} onChange={setPassword} autoComplete="current-password" />
        </Field>
        <TextLink to={paths.forgotPassword}>{t('auth.signIn.forgotPassword')}</TextLink>
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" variant="primary" loading={form.pending} disabled={busy}>
          {t('auth.signIn.submit')}
        </Button>
      </form>
    </WelcomeLayout>
  );
};

export default SignInPage;
