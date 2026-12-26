import { type FormEvent, useState } from 'react';
import { useContainer } from '@/hooks/app/useContainer';
import { useFormAction } from '@/hooks/auth/useAuth';
import Button from '@/ui/components/atoms/action/Button';
import { Input, PasswordInput } from '@/ui/components/atoms/form/fields';
import TextLink from '@/ui/components/atoms/link/TextLink';
import GoogleButton from '@/ui/components/molecules/action/GoogleButton';
import Notice from '@/ui/components/molecules/feedback/Notice';
import Field from '@/ui/components/molecules/form/Field';
import WelcomeLayout from '@/ui/components/templates/WelcomeLayout';
import { paths } from '@/ui/routing/paths';

const SignInPage = () => {
  const { auth } = useContainer();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const form = useFormAction();
  const google = useFormAction();
  const busy = form.pending || google.pending;
  const error = form.error ?? google.error;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void form.run(() => auth.signIn({ email, password }));
  };

  return (
    <WelcomeLayout
      title="À table !"
      text="Connecte-toi pour retrouver vos recettes et la liste de courses."
      footer={
        <>
          Pas encore de compte ? <TextLink to={paths.signUp}>Créer un compte</TextLink>
        </>
      }
    >
      <GoogleButton
        onClick={() => void google.run(auth.signInWithGoogle)}
        loading={google.pending}
        disabled={busy}
      />
      <form className="flex flex-col gap-4 border-t pt-6" onSubmit={submit} noValidate>
        <Field label="E-mail">
          <Input
            type="email"
            value={email}
            onChange={setEmail}
            autoComplete="username"
            placeholder="jean.d@exemple.fr"
          />
        </Field>
        <Field label="Mot de passe">
          <PasswordInput value={password} onChange={setPassword} autoComplete="current-password" />
        </Field>
        <TextLink to={paths.forgotPassword}>Mot de passe oublié ?</TextLink>
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" variant="primary" loading={form.pending} disabled={busy}>
          Se connecter
        </Button>
      </form>
    </WelcomeLayout>
  );
};

export default SignInPage;
