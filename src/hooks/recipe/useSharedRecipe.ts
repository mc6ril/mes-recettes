import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import type { PublicRecipe } from '@/core/domain/sharing/interface';
import type { Result } from '@/core/shared/errors';
import { useContainer } from '@/hooks/app/useContainer';
import { useReport } from '@/hooks/app/useReport';
import { useAuthState } from '@/hooks/auth/useAuth';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

export const useSharedRecipe = (token: string) => {
  const { publicSharing, pendingSharedRecipe } = useContainer();
  const signedIn = useAuthState().status === 'signed-in';
  const navigate = useNavigate();
  const report = useReport();
  const [opened, setOpened] = useState<Result<PublicRecipe> | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let current = true;
    pendingSharedRecipe.forget();
    void publicSharing.open(token).then((result) => current && setOpened(result));
    return () => {
      current = false;
    };
  }, [publicSharing, pendingSharedRecipe, token]);

  const add = async () => {
    if (!signedIn) {
      pendingSharedRecipe.remember(token);
      navigate(paths.signUp);
      return;
    }
    setAdding(true);
    const added = await publicSharing.add(token);
    setAdding(false);
    if (report(added, t('sharedRecipe.added')) && added.ok) {
      navigate(paths.recipe(added.value), { replace: true });
    }
  };

  const signal = async () => {
    report(await publicSharing.report(token), t('sharedRecipe.reported'));
  };

  return { opened, adding, add, signal };
};
