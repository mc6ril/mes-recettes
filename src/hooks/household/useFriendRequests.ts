import { useMemo } from 'react';
import { FriendRequests } from '@/core/domain/friends/FriendRequests';
import { useKitchen } from '@/hooks/app/useKitchen';

export const useFriendRequests = () => {
  const { household, friends, received, sent } = useKitchen();
  const householdId = household?.id ?? '';
  return useMemo(() => {
    const requests = new FriendRequests({ householdId, friends, received, sent }, new Date());
    return { received: requests.received, sent: requests.sent };
  }, [householdId, friends, received, sent]);
};
