import { type FormEvent, useState } from 'react';
import { useContainer } from '@/hooks/app/useContainer';
import { useFormAction } from '@/hooks/auth/useAuth';
import Button from '@/ui/components/atoms/action/Button';
import { Input } from '@/ui/components/atoms/form/fields';
import TextLink from '@/ui/components/atoms/link/TextLink';
import Notice from '@/ui/components/molecules/feedback/Notice';
import Field from '@/ui/components/molecules/form/Field';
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
      footer={<TextLink to={paths.signIn}>Revenir à la connexion</TextLink>}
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
