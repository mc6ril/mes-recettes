import { deleteApp, type FirebaseApp, initializeApp } from 'firebase/app';
import {
  type Auth,
  connectAuthEmulator,
  GoogleAuthProvider,
  initializeAuth,
  inMemoryPersistence,
  signInWithCredential,
} from 'firebase/auth';
import { FirebaseAuthGateway } from '@/adapters/auth/FirebaseAuthGateway';
import type { AuthUser } from '@/core/auth/model';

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
const setup = () => {
  let opened = 0;
  const windowAuth = openAuth('fenetre');
  const gateway = new FirebaseAuthGateway(openAuth('app'), () => {
    opened += 1;
    return async () => {
      const token = JSON.stringify({ sub: 'jean', email: EMAIL, email_verified: true });
      return (await signInWithCredential(windowAuth, GoogleAuthProvider.credential(token))).user;
    };
  });
  const announced: (AuthUser | null)[] = [];
  gateway.onChange((user) => announced.push(user));
  return { gateway, announced, opened: () => opened };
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
