import { useState } from 'react';
import type { PasswordChangeForm } from '@/core/domain/auth/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useFormAction } from '@/hooks/auth/useAuth';

const EMPTY: PasswordChangeForm = { current: '', next: '', confirmation: '' };

export const usePasswordChange = () => {
  const { account } = useContainer();
  const change = useFormAction();
  const reset = useFormAction();
  const [form, setForm] = useState(EMPTY);
  const [linkSent, setLinkSent] = useState(false);

  return {
    form,
    set: (field: keyof PasswordChangeForm) => (value: string) => setForm({ ...form, [field]: value }),
    pending: change.pending,
    error: change.error ?? reset.error,
    linkSent,
    submit: () => change.run(() => account.changePassword(form)),
    sendLink: async () => setLinkSent(await reset.run(() => account.sendPasswordLink())),
  };
};
