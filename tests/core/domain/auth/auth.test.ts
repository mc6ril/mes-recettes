import { FakeAuthGateway, user } from '@tests/support/fakes';
import { validateSignIn, validateSignUp } from '@/core/domain/auth/validation';
import { AuthSession } from '@/core/store/AuthSession';
import { createAuthUseCases } from '@/core/use-cases/authUseCases';

const form = {
  displayName: ' Jean ',
  email: 'Jean.D@Exemple.fr ',
  password: 'secret-123',
  confirmation: 'secret-123',
};

describe('validation', () => {
  it('normalise prénom et adresse', () => {
    expect(validateSignUp(form)).toEqual({
      ok: true,
      value: { displayName: 'Jean', email: 'jean.d@exemple.fr', password: 'secret-123' },
    });
  });

  it.each([
    [{ ...form, displayName: ' ' }, 'auth-name-empty'],
    [{ ...form, email: 'jean' }, 'auth-email-invalid'],
    [{ ...form, password: 'court', confirmation: 'court' }, 'auth-password-too-short'],
    [{ ...form, confirmation: 'autre-chose' }, 'auth-password-mismatch'],
  ])('refuse une inscription incomplète', (invalid, code) => {
    expect(validateSignUp(invalid)).toEqual({ ok: false, error: { code } });
  });

  it('exige un mot de passe à la connexion', () => {
    expect(validateSignIn({ email: 'a@b.fr', password: '' })).toEqual({
      ok: false,
      error: { code: 'auth-password-empty' },
    });
  });
});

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

  it('se déclare indisponible sans configuration', () => {
    const session = new AuthSession(null);
    session.start();
    expect(session.getSnapshot()).toMatchObject({
      status: 'unavailable',
      error: { code: 'auth-not-configured' },
    });
  });
});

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
