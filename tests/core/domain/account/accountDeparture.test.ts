import { household } from '@tests/support/fakes';
import { AccountDeparture } from '@/core/domain/account/AccountDeparture';

const shared = household({ memberIds: ['jean', 'anne'], memberNames: { jean: 'Jean', anne: 'Anne' } });
const joined = household({ ...shared, id: 'autre', ownerId: 'anne', memberIds: ['anne', 'jean'] });

describe('départ d’un foyer', () => {
  it.each([
    ['seul', household(), 'erase', null],
    ['propriétaire à plusieurs', shared, 'hand-over', { id: 'anne', name: 'Anne' }],
    ['simple membre', joined, 'leave', null],
  ])('%s', (_case, home, kind, successor) => {
    expect(new AccountDeparture(home, 'jean')).toMatchObject({ kind, successor });
  });
});
