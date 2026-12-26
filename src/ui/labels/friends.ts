import { t } from '@/ui/locales/t';

export const receivedLabel = (count: number): string =>
  count === 0 ? t('household.friends.nothingReceived') : t('household.friends.received', { count });

export const captionLabel = (category: string, friend: string | null): string =>
  friend ? t('recipes.captionWithFriend', { category, friend }) : category;
