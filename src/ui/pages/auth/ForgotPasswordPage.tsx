import { type FormEvent, useState } from 'react';
import { Link } from 'react-router';
import { useFormAction } from '@/hooks/useAuth';
import { useContainer } from '@/hooks/useContainer';
import Button from '@/ui/components/atoms/Button';
import { Input } from '@/ui/components/atoms/fields';
import Field from '@/ui/components/molecules/Field';
import Notice from '@/ui/components/molecules/Notice';
import WelcomeLayout from '@/ui/components/templates/WelcomeLayout';
import { paths } from '@/ui/routing/paths';

const ForgotPasswordPage = () => {
  const { auth } = useContainer();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const { pending, error, run } = useFormAction();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSent(await run(() => auth.requestPasswordReset(email)));
  };

  return (
    <WelcomeLayout
      title="Mot de passe oublié"
      text="Indique ton adresse pour recevoir un lien de réinitialisation."
      footer={
        <Link to={paths.signIn} className="font-medium text-accent hover:underline">
          Revenir à la connexion
        </Link>
      }
    >
      <form className="flex flex-col gap-4" onSubmit={(event) => void submit(event)} noValidate>
        <Field label="E-mail">
          <Input type="email" value={email} onChange={setEmail} autoComplete="username" />
        </Field>
        {error && <Notice tone="error">{error}</Notice>}
        {sent && (
          <Notice tone="success">Si un compte existe à cette adresse, le lien vient de partir.</Notice>
        )}
        <Button type="submit" variant="primary" loading={pending}>
          Recevoir le lien
        </Button>
      </form>
    </WelcomeLayout>
  );
};

export default ForgotPasswordPage;
