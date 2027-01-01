import { FakeAuthGateway, user } from '@tests/support/fakes';
import { AuthSession } from '@/core/store/AuthSession';

describe('AuthSession', () => {
  it('suit le fournisseur et attend la confirmation de l’adresse', () => {
    const gateway = new FakeAuthGateway();
    const session = new AuthSession(gateway);
    session.start();
    expect(session.getSnapshot().status).toBe('checking');
    gateway.listener(user({ emailVerified: false }));
    expect(session.getSnapshot().status).toBe('unverified');
    gateway.listener(user());
    expect(session.getSnapshot().status).toBe('signed-in');
    gateway.listener(null);
    expect(session.getSnapshot().status).toBe('signed-out');
  });

  it('garde l’erreur d’une connexion Google qui n’a pas abouti, jusqu’à la suivante', () => {
    const gateway = new FakeAuthGateway();
    const session = new AuthSession(gateway);
    session.start();
    gateway.listener(null, { code: 'auth-network' });
    expect(session.getSnapshot()).toMatchObject({ status: 'signed-out', error: { code: 'auth-network' } });
    gateway.listener(user());
    expect(session.getSnapshot()).toMatchObject({ status: 'signed-in', error: null });
  });

  it('la même session annoncée deux fois ne prévient qu’une fois', () => {
    const gateway = new FakeAuthGateway();
    const session = new AuthSession(gateway);
    session.start();
    let notified = 0;
    session.subscribe(() => {
      notified += 1;
    });
    gateway.listener(user());
    gateway.listener(user());
    expect(notified).toBe(1);
    gateway.listener(user({ displayName: 'Jeanne' }));
    expect(notified).toBe(2);
  });

  it('se déclare indisponible sans configuration', () => {
    const session = new AuthSession(null);
    session.start();
    expect(session.getSnapshot()).toMatchObject({
      status: 'unavailable',
      error: { code: 'auth-not-configured' },
    });
  });
});
