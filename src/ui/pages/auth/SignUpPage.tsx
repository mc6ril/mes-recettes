import { type FormEvent, useState } from 'react';
import { MIN_PASSWORD_LENGTH } from '@/core/domain/auth/validation';
import { useContainer } from '@/hooks/app/useContainer';
import { useFormAction } from '@/hooks/auth/useAuth';
import Button from '@/ui/components/atoms/action/Button';
import { Input, PasswordInput } from '@/ui/components/atoms/form/fields';
import TextLink from '@/ui/components/atoms/link/TextLink';
import Phrase from '@/ui/components/atoms/text/Phrase';
import Notice from '@/ui/components/molecules/feedback/Notice';
import Field from '@/ui/components/molecules/form/Field';
import WelcomeLayout from '@/ui/components/templates/WelcomeLayout';
import { t } from '@/ui/locales/t';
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
      title={t('auth.signUp.title')}
      text={t('auth.signUp.text')}
      footer={
        <Phrase
          text={t('auth.signUp.hasAccount')}
          tags={{ link: (content) => <TextLink to={paths.signIn}>{content}</TextLink> }}
        />
      }
    >
      <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
        <Field label={t('auth.signUp.firstName')}>
          <Input value={form.displayName} onChange={set('displayName')} autoComplete="given-name" />
        </Field>
        <Field label={t('auth.email')}>
          <Input type="email" value={form.email} onChange={set('email')} autoComplete="username" />
        </Field>
        <Field
          label={t('auth.password')}
          hint={t('auth.signUp.passwordHint', { count: MIN_PASSWORD_LENGTH })}
        >
          <PasswordInput value={form.password} onChange={set('password')} autoComplete="new-password" />
        </Field>
        <Field label={t('auth.signUp.confirmPassword')}>
          <PasswordInput
            value={form.confirmation}
            onChange={set('confirmation')}
            autoComplete="new-password"
          />
        </Field>
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" variant="primary" loading={pending}>
          {t('auth.signUp.submit')}
        </Button>
      </form>
    </WelcomeLayout>
  );
};

export default SignUpPage;
