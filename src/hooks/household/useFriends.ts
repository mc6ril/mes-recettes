import { useMemo } from 'react';
import { SharedRecipes } from '@/core/domain/friends/SharedRecipes';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useFormAction } from '@/hooks/auth/useAuth';
import { errorMessage } from '@/ui/errorMessages';

export const useFriends = () => {
  const { friends: useCases } = useContainer();
  const { friends, friendsError, recipes, base, ownIds } = useKitchen();
  const { error, run } = useFormAction();
  const sharing = friends.length > 0;
  const unshared = useMemo(
    () => (sharing ? new SharedRecipes({ recipes, base, ownIds }).left.length : 0),
    [sharing, recipes, base, ownIds],
  );

  return {
    friends: friends.map((friend) => ({ id: friend.id, name: friend.name, count: friend.recipes.length })),
    unshared,
    error: error ?? (friendsError && errorMessage(friendsError)),
    end: (friendId: string) => run(() => useCases.end(friendId)),
  };
};
