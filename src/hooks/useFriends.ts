import { useMemo, useState } from 'react';
import { SharedRecipes } from '@/core/amis/SharedRecipes';
import { errorMessage } from '@/ui/errorMessages';
import { linkTo, paths } from '@/ui/routing/paths';
import { useFormAction } from './useAuth';
import { useContainer } from './useContainer';
import { useHousehold, useKitchen } from './useKitchen';
import { useShareLink } from './useShareLink';

export const useFriends = () => {
  const { friends: useCases } = useContainer();
  const { friends, friendsError, recipes, base, ownIds } = useKitchen();
  const { name } = useHousehold();
  const { pending, error, run } = useFormAction();
  const share = useShareLink();
  const [link, setLink] = useState<string | null>(null);
  const sharing = friends.length > 0;
  const unshared = useMemo(
    () => (sharing ? new SharedRecipes({ recipes, base, ownIds }).left.length : 0),
    [sharing, recipes, base, ownIds],
  );

  const invite = () =>
    run(async () => {
      const token = await useCases.invite();
      if (token.ok) {
        const url = linkTo(paths.befriend(token.value));
        setLink(url);
        void share(`Deviens ami avec « ${name} » sur Mes recettes`, url);
      }
      return token;
    });

  return {
    friends: friends.map((friend) => ({ id: friend.id, name: friend.name, count: friend.recipes.length })),
    unshared,
    link,
    pending,
    error: error ?? (friendsError && errorMessage(friendsError)),
    invite,
    end: (friendId: string) => run(() => useCases.end(friendId)),
  };
};
