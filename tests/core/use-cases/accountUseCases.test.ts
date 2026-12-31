import {
  FakeAuthGateway,
  fakeFriends,
  fakeHouseholds,
  fakePublicRecipes,
  household,
  user,
} from '@tests/support/fakes';
import { AccountDeparture } from '@/core/domain/account/AccountDeparture';
import type { AuthUser } from '@/core/domain/auth/model';
import type { Household } from '@/core/domain/household/model';
import { fail, ok, type Result } from '@/core/shared/errors';
import { AccountUseCases } from '@/core/use-cases/AccountUseCases';

const shared = household({ memberIds: ['jean', 'anne'], memberNames: { jean: 'Jean', anne: 'Anne' } });
const joined = household({ ...shared, id: 'autre', ownerId: 'anne', memberIds: ['anne', 'jean'] });

type Options = {
  current?: AuthUser | null;
  flushed?: Result<void>;
  identity?: Result<void>;
  homes?: Household[];
  erased?: Result<void>;
};

const setup = ({
  current = user(),
  flushed = ok(undefined),
  identity = ok(undefined),
  homes = [household()],
  erased = ok(undefined),
}: Options = {}) => {
  const log: unknown[][] = [];
  const auth = new FakeAuthGateway(log);
  auth.identity = identity;
  const households = fakeHouseholds(log);
  households.homes.push(...homes);
  households.outcome.erase = erased;
  const account = new AccountUseCases({
    auth,
    households: households.gateway,
    friends: fakeFriends(log).gateway,
    links: fakePublicRecipes(log).gateway,
    store: { open: (...args) => log.push(['ouvre', ...args]), close: () => log.push(['ferme']) },
    currentUser: () => current,
    flush: async () => flushed,
  });
  return { account, log };
};

describe('départ d’un foyer', () => {
  it.each([
    ['seul', household(), 'erase', null],
    ['propriétaire à plusieurs', shared, 'hand-over', { id: 'anne', name: 'Anne' }],
    ['simple membre', joined, 'leave', null],
  ])('%s', (_case, home, kind, successor) => {
    expect(new AccountDeparture(home, 'jean')).toMatchObject({ kind, successor });
  });
});

describe('changer de mot de passe', () => {
  const form = { current: 'ancien-123', next: 'nouveau-123', confirmation: 'nouveau-123' };

  it('vérifie l’ancien, puis enregistre le nouveau', async () => {
    const { account, log } = setup();
    expect(await account.changePassword(form)).toEqual({ ok: true, value: undefined });
    expect(log).toEqual([
      ['confirmIdentity', 'ancien-123'],
      ['changePassword', 'nouveau-123'],
    ]);
  });

  it.each([
    [{ ...form, current: '' }, 'auth-password-empty'],
    [{ ...form, next: 'court', confirmation: 'court' }, 'auth-password-too-short'],
    [{ ...form, confirmation: 'autre-chose' }, 'auth-password-mismatch'],
  ])('refuse un formulaire incomplet', async (invalid, code) => {
    const { account, log } = setup();
    expect(await account.changePassword(invalid)).toMatchObject({ error: { code } });
    expect(log).toEqual([]);
  });

  it('ne change rien si l’ancien est faux', async () => {
    const { account, log } = setup({ identity: fail('auth-invalid-credentials') });
    expect(await account.changePassword(form)).toMatchObject({ error: { code: 'auth-password-wrong' } });
    expect(log).toEqual([['confirmIdentity', 'ancien-123']]);
  });

  it('envoie un lien à l’adresse du compte', async () => {
    const { account, log } = setup();
    expect(await account.sendPasswordLink()).toEqual({ ok: true, value: 'jean.d@exemple.fr' });
    expect(log).toEqual([['sendPasswordReset', 'jean.d@exemple.fr']]);
  });
});

describe('supprimer son compte', () => {
  it('efface le foyer dont on est le seul membre, puis le compte', async () => {
    const { account, log } = setup();
    expect((await account.remove('secret-123')).ok).toBe(true);
    expect(log).toEqual([
      ['confirmIdentity', 'secret-123'],
      ['ferme'],
      ['endAll', 'foyer'],
      ['withdrawAll', 'foyer'],
      ['erase', 'foyer'],
      ['forget', 'jean.d@exemple.fr'],
      ['deleteAccount'],
    ]);
  });

  it('laisse leurs recettes aux autres membres, dans chacun de ses foyers', async () => {
    const { account, log } = setup({ homes: [shared, joined] });
    await account.remove('secret-123');
    expect(log.slice(2, -2)).toEqual([
      ['handOver', shared, 'anne'],
      ['removeMember', joined, 'jean'],
    ]);
  });

  it.each([
    ['des écritures attendent', { flushed: fail('sync-pending-writes') }, 'sync-pending-writes', []],
    [
      'le mot de passe est faux',
      { identity: fail('auth-invalid-credentials') },
      'auth-password-wrong',
      [['confirmIdentity', 'secret-123']],
    ],
  ])('ne touche à rien si %s', async (_case, options, code, calls) => {
    const { account, log } = setup(options);
    expect(await account.remove('secret-123')).toMatchObject({ error: { code } });
    expect(log).toEqual(calls);
  });

  it('garde le compte et rouvre le carnet si l’effacement échoue', async () => {
    const { account, log } = setup({ erased: fail('sync-offline') });
    expect(await account.remove('secret-123')).toMatchObject({ error: { code: 'sync-offline' } });
    expect(log.at(-1)).toEqual(['ouvre', 'jean', 'jean.d@exemple.fr']);
    expect(log).not.toContainEqual(['deleteAccount']);
  });

  it('exige le mot de passe quand le compte en a un, prépare Google sinon', async () => {
    const withPassword = setup();
    expect(await withPassword.account.remove('')).toMatchObject({ error: { code: 'auth-password-empty' } });
    await withPassword.account.prepareRemoval();
    expect(withPassword.log).toEqual([]);

    const google = setup({ current: user({ hasPassword: false }) });
    await google.account.prepareRemoval();
    await google.account.remove('');
    expect(google.log.slice(0, 2)).toEqual([['prepareGoogleConfirmation'], ['confirmIdentity', null]]);
  });
});
