import type { Household } from '@/core/foyer/model';

export { recipe } from './fixtures';

export const household = (ownerId: string): Household => ({
  id: 'foyer',
  name: 'Chez nous',
  ownerId,
  memberIds: [ownerId],
  memberNames: { [ownerId]: 'Anne' },
});
