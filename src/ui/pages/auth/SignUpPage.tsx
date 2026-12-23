import { type FormEvent, useState } from 'react';
import { Link } from 'react-router';
import { MIN_PASSWORD_LENGTH } from '@/core/auth/validation';
import { useFormAction } from '@/hooks/useAuth';
import { useContainer } from '@/hooks/useContainer';
import Button from '@/ui/components/atoms/Button';
import { Input, PasswordInput } from '@/ui/components/atoms/fields';
import Field from '@/ui/components/molecules/Field';
import Notice from '@/ui/components/molecules/Notice';
import WelcomeLayout from '@/ui/components/templates/WelcomeLayout';
import { paths } from '@/ui/routing/paths';

const SignUpPage = () => {
  const { auth } = useContainer();
  const [form, setForm] = useState({ displayName: '', email: '', password: '', confirmation: '' });
  const { pending, error, run } = useFormAction();
  const set = (key: keyof typeof form) => (value: string) => setForm({ ...form, [key]: value });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void run(() => auth.signUp(form));
  };

  return (
    <WelcomeLayout
      title="Créer un compte"
      text="Un compte par personne ; vous partagerez ensuite le même foyer."
      footer={
        <>
          Déjà un compte ?{' '}
          <Link to={paths.signIn} className="font-medium text-accent hover:underline">
            Se connecter
          </Link>
        </>
      }
    >
      <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
        <Field label="Prénom">
          <Input value={form.displayName} onChange={set('displayName')} autoComplete="given-name" />
        </Field>
        <Field label="E-mail">
          <Input type="email" value={form.email} onChange={set('email')} autoComplete="username" />
        </Field>
        <Field label="Mot de passe" hint={`Au moins ${MIN_PASSWORD_LENGTH} caractères.`}>
          <PasswordInput value={form.password} onChange={set('password')} autoComplete="new-password" />
        </Field>
        <Field label="Confirmer le mot de passe">
          <PasswordInput
            value={form.confirmation}
            onChange={set('confirmation')}
            autoComplete="new-password"
          />
        </Field>
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" variant="primary" loading={pending}>
          Créer mon compte
        </Button>
      </form>
    </WelcomeLayout>
  );
};

export default SignUpPage;
