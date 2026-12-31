import { useEffect, useState } from 'react';
import type { PendingInvitationInterface } from '@/core/domain/household/interface';
import type { Result } from '@/core/shared/errors';
import { useFormAction } from '@/hooks/auth/useAuth';

export type InvitationUseCases = {
  open: (token: string) => Promise<Result<{ householdName: string }>>;
  accept: (token: string) => Promise<Result<void>>;
};

export const useInvitation = (
  token: string,
  { open, accept }: InvitationUseCases,
  pendingLink: PendingInvitationInterface,
) => {
  const [invitation, setInvitation] = useState<Result<{ householdName: string }> | null>(null);
  const { pending, error, run } = useFormAction();

  useEffect(() => {
    let current = true;
    pendingLink.forget();
    void open(token).then((result) => current && setInvitation(result));
    return () => {
      current = false;
    };
  }, [open, pendingLink, token]);

  return { invitation, pending, error, accept: () => run(() => accept(token)) };
};
