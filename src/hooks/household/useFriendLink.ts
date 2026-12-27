import { useState } from 'react';
import { useContainer } from '@/hooks/app/useContainer';
import { useHousehold } from '@/hooks/app/useKitchen';
import { useFormAction } from '@/hooks/auth/useAuth';
import { useShareLink } from '@/hooks/household/useShareLink';
import { t } from '@/ui/locales/t';
import { linkTo, paths } from '@/ui/routing/paths';

export const useFriendLink = () => {
  const { friends } = useContainer();
  const { name } = useHousehold();
  const { pending, error, run } = useFormAction();
  const share = useShareLink();
  const [url, setUrl] = useState<string | null>(null);

  const create = () =>
    run(async () => {
      const token = await friends.invite();
      if (token.ok) {
        const created = linkTo(paths.befriend(token.value));
        setUrl(created);
        void share(t('household.friends.shareTitle', { name }), created);
      }
      return token;
    });

  return { url, pending, error, create };
};
