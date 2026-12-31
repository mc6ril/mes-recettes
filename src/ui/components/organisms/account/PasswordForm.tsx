import type { FormEvent } from 'react';
import { MIN_PASSWORD_LENGTH } from '@/core/domain/auth/validation';
import { usePasswordChange } from '@/hooks/account/usePasswordChange';
import { useCurrentUser } from '@/hooks/auth/useAuth';
import Button from '@/ui/components/atoms/action/Button';
import { PasswordInput } from '@/ui/components/atoms/form/fields';
import TextLink from '@/ui/components/atoms/link/TextLink';
import Notice from '@/ui/components/molecules/feedback/Notice';
import Field from '@/ui/components/molecules/form/Field';
import { t } from '@/ui/locales/t';

type PasswordFormProps = { onChanged: () => void };

const PasswordForm = ({ onChanged }: PasswordFormProps) => {
  const { email } = useCurrentUser();
  const { form, set, pending, error, linkSent, submit, sendLink } = usePasswordChange();

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (await submit()) {
      onChanged();
    }
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={(event) => void onSubmit(event)} noValidate>
      <input type="email" autoComplete="username" value={email ?? ''} readOnly hidden />
      <Field label={t('household.password.current')}>
        <PasswordInput value={form.current} onChange={set('current')} autoComplete="current-password" />
      </Field>
      <TextLink onClick={() => void sendLink()} className="self-start">
        {t('household.password.forgotten')}
      </TextLink>
      {linkSent && <Notice tone="success">{t('household.password.linkSent', { email: email ?? '' })}</Notice>}
      <Field
        label={t('household.password.next')}
        hint={t('auth.signUp.passwordHint', { count: MIN_PASSWORD_LENGTH })}
      >
        <PasswordInput value={form.next} onChange={set('next')} autoComplete="new-password" />
      </Field>
      <Field label={t('household.password.confirmation')}>
        <PasswordInput value={form.confirmation} onChange={set('confirmation')} autoComplete="new-password" />
      </Field>
      {error && <Notice tone="error">{error}</Notice>}
      <Button type="submit" variant="primary" loading={pending} className="self-end">
        {t('household.password.submit')}
      </Button>
    </form>
  );
};

export default PasswordForm;
