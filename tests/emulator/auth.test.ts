import { deleteApp, type FirebaseApp, initializeApp } from 'firebase/app';
import {
  type Auth,
  connectAuthEmulator,
  GoogleAuthProvider,
  initializeAuth,
  inMemoryPersistence,
  reauthenticateWithCredential,
  signInWithCredential,
  updateCurrentUser,
} from 'firebase/auth';
import { FirebaseAuthGateway } from '@/adapters/auth/FirebaseAuthGateway';
import type { AuthUser } from '@/core/domain/auth/model';
import type { AppErrorCode } from '@/core/shared/errors';

const EMAIL = 'jean.d@exemple.fr';

let apps: FirebaseApp[] = [];

const openAuth = (name: string): Auth => {
  const app = initializeApp({ apiKey: 'demo', projectId: 'demo-recettes' }, name);
  apps.push(app);
  const auth = initializeAuth(app, { persistence: inMemoryPersistence });
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  return auth;
};

/** Joue la fenêtre Google : une autre instance connecte la personne. */
const setup = ({ back = null }: { back?: 'connected' | 'failed' | null } = {}) => {
  let opened = 0;
  let chosen = 'jean';
  const windowAuth = openAuth('fenetre');
  const gateway = new FirebaseAuthGateway(openAuth('app'), () => {
    opened += 1;
    const token = () =>
      GoogleAuthProvider.credential(
        JSON.stringify({ sub: chosen, email: `${chosen}.d@exemple.fr`, email_verified: true }),
      );
    const signIn = async () => (await signInWithCredential(windowAuth, token())).user;
    return {
      signIn,
      resume: async () => {
        if (back === 'failed') {
          throw Object.assign(new Error('réseau'), { code: 'auth/network-request-failed' });
        }
        return back ? signIn() : null;
      },
      prepareConfirmation: (user) => updateCurrentUser(windowAuth, user),
      confirm: async () => {
        if (!windowAuth.currentUser) {
          throw new Error('non préparée');
        }
        return (await reauthenticateWithCredential(windowAuth.currentUser, token())).user;
      },
    };
  });
  const announced: (AuthUser | null)[] = [];
  const errors: (AppErrorCode | undefined)[] = [];
  gateway.onChange((user, error) => {
    announced.push(user);
    errors.push(error?.code);
  });
  const choose = (id: string) => {
    chosen = id;
  };
  return { gateway, announced, errors, choose, opened: () => opened };
};

beforeEach(async () => {
  await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-recettes/accounts', { method: 'DELETE' });
});
afterEach(async () => {
  await Promise.all(apps.map(deleteApp));
  apps = [];
});

it('prépare Google dès que personne n’est connecté, sans attendre le clic', async () => {
  const { announced, opened } = setup();
  await expect.poll(() => announced).toEqual([null]);
  expect(opened()).toBe(1);
});

it('reprend dans l’app la personne connectée par la fenêtre Google', async () => {
  const { gateway, announced } = setup();
  await expect.poll(() => announced.length).toBe(1);
  expect(await gateway.signInWithGoogle()).toMatchObject({ ok: true, value: { email: EMAIL } });
  await expect.poll(() => announced.at(-1)).toMatchObject({ email: EMAIL, emailVerified: true });
  expect(await gateway.reloadUser()).toMatchObject({ ok: true, value: { email: EMAIL } });

  await gateway.signOut();
  await expect.poll(() => announced.at(-1)).toBeNull();
  expect(await gateway.signInWithGoogle()).toMatchObject({ ok: true, value: { email: EMAIL } });
});

it('au retour de Google, annonce la personne sans repasser par l’écran de connexion', async () => {
  const { announced } = setup({ back: 'connected' });
  await expect.poll(() => announced.length).toBeGreaterThan(0);
  expect(announced[0]).toMatchObject({ email: EMAIL, emailVerified: true });
});

it('au retour de Google, dit pourquoi la connexion n’a pas abouti', async () => {
  const { announced, errors } = setup({ back: 'failed' });
  await expect.poll(() => announced).toEqual([null]);
  expect(errors).toEqual(['auth-network']);
});

const signedUp = async () => {
  const opened = setup();
  await opened.gateway.signUp({ displayName: 'Jean', email: EMAIL, password: 'ancien-123' });
  return opened;
};

it('change le mot de passe après avoir vérifié l’ancien', async () => {
  const { gateway } = await signedUp();
  expect(await gateway.confirmIdentity('faux-123')).toMatchObject({
    error: { code: 'auth-invalid-credentials' },
  });
  expect(await gateway.confirmIdentity('ancien-123')).toMatchObject({ ok: true });
  expect(await gateway.changePassword('nouveau-123')).toMatchObject({ ok: true });
  await gateway.signOut();
  expect(await gateway.signIn(EMAIL, 'ancien-123')).toMatchObject({ ok: false });
  expect(await gateway.signIn(EMAIL, 'nouveau-123')).toMatchObject({
    ok: true,
    value: { hasPassword: true },
  });
});

it('supprime le compte et ferme la session', async () => {
  const { gateway, announced } = await signedUp();
  await expect.poll(() => announced.at(-1)).toMatchObject({ email: EMAIL });
  expect(await gateway.deleteAccount()).toMatchObject({ ok: true });
  await expect.poll(() => announced.at(-1)).toBeNull();
  expect(await gateway.signIn(EMAIL, 'ancien-123')).toMatchObject({ ok: false });
});

it('avec Google, confirme la même personne, pas une autre', async () => {
  const { gateway, choose } = setup();
  expect(await gateway.signInWithGoogle()).toMatchObject({ ok: true, value: { hasPassword: false } });
  await gateway.prepareGoogleConfirmation();
  choose('paul');
  expect(await gateway.confirmIdentity(null)).toMatchObject({ error: { code: 'auth-other-account' } });
  choose('jean');
  expect(await gateway.confirmIdentity(null)).toMatchObject({ ok: true });
  expect(await gateway.deleteAccount()).toMatchObject({ ok: true });
});
