import { FakeAuthGateway, user } from '@tests/support/fakes';
import { ok } from '@/core/shared/errors';
import { AuthSession } from '@/core/store/AuthSession';
import { UserDataUseCases } from '@/core/use-cases/auth/UserDataUseCases';

const settle = () => new Promise((resolve) => setTimeout(resolve));

it('ouvre à la connexion, puis ferme et efface avant de rouvrir pour quelqu’un d’autre', async () => {
  const gateway = new FakeAuthGateway();
  const session = new AuthSession(gateway);
  const log: string[] = [];
  new UserDataUseCases({
    session,
    store: { open: (id) => log.push(`ouvre ${id}`), close: () => log.push('ferme') },
    localData: {
      clear: async () => {
        await settle();
        log.push('efface');
        return ok(undefined);
      },
    },
    onClearError: () => {},
  }).follow();
  session.start();
  gateway.listener(user({ emailVerified: false }));
  gateway.listener(user());
  gateway.listener(user());
  await settle();
  gateway.listener(null);
  gateway.listener(user({ id: 'paul' }));
  await settle();
  await settle();
  expect(log).toEqual(['ouvre jean', 'ferme', 'efface', 'ouvre paul']);
});
