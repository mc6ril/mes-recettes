import { FakeAuthGateway, user } from '@tests/support/fakes';
import { AuthSession } from '@/core/store/AuthSession';
import { createAuthUseCases } from '@/core/use-cases/auth/authUseCases';

describe('cas d’usage', () => {
  const setup = (flush = { ok: true, value: undefined } as const) => {
    const gateway = new FakeAuthGateway();
    const session = new AuthSession(gateway);
    session.start();
    return { gateway, session, auth: createAuthUseCases({ gateway: session, flush: async () => flush }) };
  };

  it('signale une adresse toujours pas confirmée', async () => {
    const { gateway, auth } = setup();
    gateway.current = user({ emailVerified: false });
    expect(await auth.confirmEmailVerified()).toMatchObject({ error: { code: 'auth-email-not-verified' } });
  });

  it('ne déconnecte pas tant que des écritures attendent', async () => {
    const gateway = new FakeAuthGateway();
    const session = new AuthSession(gateway);
    session.start();
    gateway.listener(user());
    const auth = createAuthUseCases({
      gateway: session,
      flush: async () => ({ ok: false, error: { code: 'sync-pending-writes' } }),
    });
    expect(await auth.signOut()).toMatchObject({ ok: false });
    expect(session.getSnapshot().status).toBe('signed-in');
  });
});
