import { useEffect, useRef, useState } from 'react';
import { AccountDeparture } from '@/core/domain/account/AccountDeparture';
import { useContainer } from '@/hooks/app/useContainer';
import { useHousehold } from '@/hooks/app/useKitchen';
import { useToast } from '@/hooks/app/useReport';
import { useCurrentUser, useFormAction } from '@/hooks/auth/useAuth';
import { errorMessage } from '@/ui/errorMessages';
import { memberLabel } from '@/ui/labels/household';
import { t } from '@/ui/locales/t';

export const useAccountRemoval = () => {
  const { account } = useContainer();
  const user = useCurrentUser();
  const household = useHousehold();
  const show = useToast();
  const { pending, error, run } = useFormAction();
  const [password, setPassword] = useState('');
  const visible = useRef(true);
  const { kind, successor } = new AccountDeparture(household, user.id);

  useEffect(() => {
    visible.current = true;
    void account.prepareRemoval();
    return () => {
      visible.current = false;
    };
  }, [account]);

  const remove = () =>
    run(async () => {
      const removed = await account.remove(password);
      if (removed.ok) {
        show(t('household.removal.done'));
      } else if (!visible.current) {
        show(errorMessage(removed.error), 'error');
      }
      return removed;
    });

  return {
    kind,
    householdName: household.name,
    successorName: successor ? memberLabel(successor.name) : '',
    hasPassword: user.hasPassword,
    password,
    setPassword,
    pending,
    error,
    remove,
  };
};
