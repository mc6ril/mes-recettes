import { type FormEvent, useState } from 'react';
import { firstNameOf } from '@/core/domain/auth/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useLanguage } from '@/hooks/app/useLanguage';
import { useCurrentUser, useFormAction } from '@/hooks/auth/useAuth';
import Button from '@/ui/components/atoms/action/Button';
import { Input } from '@/ui/components/atoms/form/fields';
import TextLink from '@/ui/components/atoms/link/TextLink';
import Notice from '@/ui/components/molecules/feedback/Notice';
import Field from '@/ui/components/molecules/form/Field';
import WelcomeLayout from '@/ui/components/templates/WelcomeLayout';
import { t } from '@/ui/locales/t';

const CreateHouseholdPage = () => {
  const { household, auth } = useContainer();
  const { words } = useLanguage();
  const user = useCurrentUser();
  const [name, setName] = useState('');
  const { pending, error, run } = useFormAction();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void run(() => household.create(name));
  };

  return (
    <WelcomeLayout
      title={t('household.create.title', { name: firstNameOf(user, words.author) })}
      text={t('household.create.text')}
      footer={<TextLink onClick={() => void auth.signOut()}>{t('auth.otherAccount')}</TextLink>}
    >
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label={t('household.create.name')}>
          <Input value={name} onChange={setName} placeholder={t('household.create.namePlaceholder')} />
        </Field>
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" variant="primary" loading={pending}>
          {t('household.create.submit')}
        </Button>
      </form>
    </WelcomeLayout>
  );
};

export default CreateHouseholdPage;
