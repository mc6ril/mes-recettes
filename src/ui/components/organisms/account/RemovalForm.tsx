import type { FormEvent } from 'react';
import { useAccountRemoval } from '@/hooks/account/useAccountRemoval';
import Button from '@/ui/components/atoms/action/Button';
import { PasswordInput } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';
import Notice from '@/ui/components/molecules/feedback/Notice';
import Field from '@/ui/components/molecules/form/Field';
import { t } from '@/ui/locales/t';

type RemovalFormProps = { onCancel: () => void };

const RemovalForm = ({ onCancel }: RemovalFormProps) => {
  const { kind, householdName, successorName, hasPassword, password, setPassword, pending, error, remove } =
    useAccountRemoval();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void remove();
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
      <Text>
        {t(`household.removal.consequences.${kind}`, { name: householdName, successor: successorName })}
      </Text>
      <Text variant="strong">{t('household.removal.final')}</Text>
      {hasPassword ? (
        <Field label={t('household.removal.password')}>
          <PasswordInput value={password} onChange={setPassword} autoComplete="current-password" />
        </Field>
      ) : (
        <Text>{t('household.removal.google')}</Text>
      )}
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button onClick={onCancel} autoFocus>
          {t('common.cancel')}
        </Button>
        <Button type="submit" variant="danger" loading={pending}>
          {t('household.removal.submit')}
        </Button>
      </div>
    </form>
  );
};

export default RemovalForm;
