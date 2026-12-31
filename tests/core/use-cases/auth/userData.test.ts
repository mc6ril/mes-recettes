import { FakeAuthGateway, user } from '@tests/support/fakes';
import { AuthSession } from '@/core/store/AuthSession';
import { bindUserData } from '@/core/use-cases/auth/userData';

const settle = () => new Promise((resolve) => setTimeout(resolve));

it('ouvre à la connexion, puis ferme et efface avant de rouvrir pour quelqu’un d’autre', async () => {
  const gateway = new FakeAuthGateway();
  const session = new AuthSession(gateway);
  const log: string[] = [];
  bindUserData({
    session,
    store: { open: (id) => log.push(`ouvre ${id}`), close: () => log.push('ferme') },
    localData: {
      clear: async () => {
        await settle();
        log.push('efface');
      },
    },
    onClearError: () => {},
  });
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
