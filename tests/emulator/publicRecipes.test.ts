import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { recipe } from '@tests/support/fixtures';
import {
  collection,
  deleteDoc,
  doc,
  type Firestore,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { FirestoreHouseholds } from '@/adapters/firestore/repositories/FirestoreHouseholds';
import { FirestorePublicRecipes } from '@/adapters/firestore/repositories/FirestorePublicRecipes';
import { FirestoreWriter } from '@/adapters/firestore/sync/FirestoreWriter';
import { RecipeCodec } from '@/core/domain/recipe-storage/RecipeCodec';
import type { PublicLink } from '@/core/domain/sharing/interface';
import { SyncMonitor } from '@/core/store/SyncMonitor';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

const TOKEN = 'k3Jd9xQ2mZ7vN4pL8sT1wY6bR0cF5hGa';
const LINK = { recipeId: 'cake', token: TOKEN };
const PUBLIC = `publicRecipes/${TOKEN}`;
const REPORT = `reports/${TOKEN}`;
const cake = recipe({ id: 'cake', title: 'Cake' });
const shared = { token: TOKEN, householdId: 'nord', recipe: cake };

let env: RulesTestEnvironment;

const adapters = (db: Firestore) => ({
  db,
  recipes: new FirestorePublicRecipes(
    () => db,
    new FirestoreWriter(new SyncMonitor()),
    new RecipeCodec(kitchenLanguage),
  ),
  households: new FirestoreHouseholds(() => db),
});

const device = (uid: string, verified = true) =>
  adapters(
    env
      .authenticatedContext(uid, { email: `${uid}@exemple.fr`, email_verified: verified })
      .firestore() as unknown as Firestore,
  );

const visitor = () => adapters(env.unauthenticatedContext().firestore() as unknown as Firestore);

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-recettes',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  for (const [id, uid] of [
    ['nord', 'anne'],
    ['sud', 'carla'],
  ] as const) {
    await device(uid).households.create({
      id,
      name: id,
      ownerId: uid,
      memberIds: [uid],
      memberNames: { [uid]: uid },
    });
  }
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore() as unknown as Firestore, 'admins/chef'), {});
  });
});

afterAll(() => env.cleanup());

const publish = () => device('anne').recipes.publish(shared, { renewed: false });

const linksOf = (uid: string, householdId: string) =>
  new Promise<PublicLink[]>((resolve, reject) => {
    device(uid).recipes.watchLinks(householdId, resolve, reject);
  });

describe('recette partagée par lien', () => {
  it('se lit sans compte, mais ne se liste pas', async () => {
    expect((await publish()).ok).toBe(true);
    expect(await visitor().recipes.read(TOKEN)).toEqual({ ok: true, value: shared });
    expect(await linksOf('anne', 'nord')).toEqual([LINK]);
    await assertFails(getDocs(collection(visitor().db, 'publicRecipes')));
    await assertFails(getDocs(collection(device('anne').db, 'publicRecipes')));
    await assertFails(getDocs(collection(device('carla').db, 'households/nord/links')));
  });

  it('se met à jour sous le même lien, par son foyer seulement', async () => {
    await publish();
    const changed = { ...shared, recipe: { ...cake, title: 'Cake salé' } };
    expect((await device('carla').recipes.publish(changed, { renewed: true })).ok).toBe(false);
    expect((await device('anne').recipes.publish(changed, { renewed: true })).ok).toBe(true);
    expect(await visitor().recipes.read(TOKEN)).toMatchObject({ value: { recipe: { title: 'Cake salé' } } });
  });

  it('ne se publie que pour son foyer, avec un compte confirmé et un lien long', async () => {
    expect((await device('carla').recipes.publish(shared, { renewed: false })).ok).toBe(false);
    expect((await device('anne', false).recipes.publish(shared, { renewed: false })).ok).toBe(false);
    expect((await visitor().recipes.publish(shared, { renewed: false })).ok).toBe(false);
    const short = { ...shared, token: 'court' };
    expect((await device('anne').recipes.publish(short, { renewed: false })).ok).toBe(false);
  });

  it('refuse un document isolé ou avec un champ de trop', async () => {
    const { db } = device('anne');
    const fields = { householdId: 'nord', recipeId: 'cake', content: '{}', sharedAt: serverTimestamp() };
    const both = (extra: object) => {
      const batch = writeBatch(db);
      batch.set(doc(db, PUBLIC), { ...fields, ...extra });
      batch.set(doc(db, 'households/nord/links/cake'), { token: TOKEN });
      return batch.commit();
    };
    await assertFails(setDoc(doc(db, PUBLIC), fields));
    await assertFails(setDoc(doc(db, 'households/nord/links/cake'), { token: TOKEN }));
    await assertFails(both({ by: 'Anne' }));
    await assertSucceeds(both({}));
  });

  it('disparaît quand le foyer arrête, et lui seul', async () => {
    await publish();
    expect((await device('carla').recipes.withdraw('nord', LINK)).ok).toBe(false);
    await assertFails(deleteDoc(doc(device('anne').db, PUBLIC)));
    await assertFails(deleteDoc(doc(device('anne').db, 'households/nord/links/cake')));
    expect((await device('anne').recipes.withdraw('nord', LINK)).ok).toBe(true);
    expect(await visitor().recipes.read(TOKEN)).toEqual({ ok: true, value: null });
    expect(await linksOf('anne', 'nord')).toEqual([]);
  });

  it('disparaît avec le foyer', async () => {
    await publish();
    const anne = device('anne');
    expect((await anne.recipes.withdrawAll('nord')).ok).toBe(true);
    expect((await anne.households.erase('nord')).ok).toBe(true);
    expect(await visitor().recipes.read(TOKEN)).toEqual({ ok: true, value: null });
  });

  it('ignore un contenu illisible', async () => {
    const { db } = device('anne');
    const batch = writeBatch(db);
    batch.set(doc(db, PUBLIC), {
      householdId: 'nord',
      recipeId: 'cake',
      content: '{"id":"cake"}',
      sharedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'households/nord/links/cake'), { token: TOKEN });
    await batch.commit();
    expect(await visitor().recipes.read(TOKEN)).toEqual({ ok: true, value: null });
  });
});

describe('signalement', () => {
  it('se fait sans compte, une fois, pour une recette qui existe', async () => {
    await assertFails(setDoc(doc(visitor().db, REPORT), { at: serverTimestamp() }));
    await publish();
    await assertFails(setDoc(doc(visitor().db, REPORT), { at: serverTimestamp(), text: 'x' }));
    expect((await visitor().recipes.report(TOKEN)).ok).toBe(true);
    await assertFails(setDoc(doc(visitor().db, REPORT), { at: serverTimestamp() }));
    expect((await visitor().recipes.report(TOKEN)).ok).toBe(true);
    await assertFails(getDoc(doc(visitor().db, REPORT)));
    await assertFails(getDocs(collection(device('anne').db, 'reports')));
  });

  it('l’administrateur garde ou retire la recette', async () => {
    await publish();
    const admin = device('chef').recipes;
    await visitor().recipes.report(TOKEN);
    expect(await admin.reported()).toEqual({ ok: true, value: [shared] });
    expect((await device('carla').recipes.dismiss(TOKEN)).ok).toBe(false);
    expect((await device('carla').recipes.moderate(shared)).ok).toBe(false);

    expect((await admin.dismiss(TOKEN)).ok).toBe(true);
    expect(await admin.reported()).toEqual({ ok: true, value: [] });

    await visitor().recipes.report(TOKEN);
    expect((await admin.moderate(shared)).ok).toBe(true);
    expect(await admin.reported()).toEqual({ ok: true, value: [] });
    expect(await visitor().recipes.read(TOKEN)).toEqual({ ok: true, value: null });
    expect(await linksOf('anne', 'nord')).toEqual([]);
  });
});
