import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import type { Firestore } from 'firebase/firestore';
import { FirestoreHouseholds } from '@/adapters/firestore/FirestoreHouseholds';
import { FirestoreRecipes } from '@/adapters/firestore/FirestoreRecipes';
import { FirestoreShopping } from '@/adapters/firestore/FirestoreShopping';
import { SyncMonitor } from '@/adapters/firestore/SyncMonitor';
import type { ShoppingData } from '@/core/courses/model';
import type { Household } from '@/core/foyer/model';
import type { Recipe } from '@/core/recettes/model';
import { household, recipe } from '../support/fixturesFirestore';

const TOKEN = 'k3Jd9xQ2mZ7vN4pL8sT1wY6bR0cF5hGa';

let env: RulesTestEnvironment;

/** Un appareil connecté : mêmes adapters que l'application. */
const device = (uid: string) => {
  const db = env.authenticatedContext(uid, { email_verified: true }).firestore() as unknown as Firestore;
  const monitor = new SyncMonitor();
  const open = () => db;
  return {
    monitor,
    households: new FirestoreHouseholds(open),
    recipes: new FirestoreRecipes(open, monitor),
    shopping: new FirestoreShopping(open, monitor),
  };
};

const latest = <T>() => {
  let value: T | undefined;
  return { set: (next: T) => (value = next), get: () => value };
};

const unexpected = (error: unknown) => {
  throw new Error(JSON.stringify(error));
};

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-recettes',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
beforeEach(() => env.clearFirestore());
afterAll(() => env.cleanup());

const createShared = async () => {
  const anne = device('anne');
  const bruno = device('bruno');
  expect(await anne.households.create(household('anne'))).toMatchObject({ ok: true });
  await anne.households.createInvitation({
    token: TOKEN,
    householdId: 'foyer',
    householdName: 'Chez nous',
    invitedBy: 'anne',
    expiresAt: new Date(Date.now() + 3600_000).toISOString(),
  });
  const invitation = await bruno.households.readInvitation(TOKEN);
  if (!invitation.ok || !invitation.value) {
    throw new Error('invitation illisible');
  }
  expect(
    await bruno.households.acceptInvitation(invitation.value, { id: 'bruno', name: 'Bruno' }),
  ).toMatchObject({
    ok: true,
  });
  return { anne, bruno };
};

it('annonce l’absence de foyer, puis sa création', async () => {
  const anne = device('anne');
  const seen = latest<Household | null>();
  const stop = anne.households.watch('anne', seen.set, unexpected);
  await vi.waitFor(() => expect(seen.get()).toBeNull());
  await anne.households.create(household('anne'));
  await vi.waitFor(() => expect(seen.get()).toMatchObject({ id: 'foyer', memberNames: { anne: 'Anne' } }));
  stop();
});

it('n’annonce un foyer qu’une fois connu du serveur : ses données s’ouvrent aussitôt sans refus', async () => {
  const anne = device('anne');
  const recipes = latest<Recipe[]>();
  const errors: unknown[] = [];
  let opened = false;
  const stop = anne.households.watch(
    'anne',
    (found) => {
      if (found && !opened) {
        opened = true;
        anne.recipes.watch(found.id, recipes.set, (error) => errors.push(error));
      }
    },
    unexpected,
  );
  await anne.households.create(household('anne'));
  await vi.waitFor(() => expect(errors.length > 0 || recipes.get() !== undefined).toBe(true));
  expect(errors).toEqual([]);
  expect(recipes.get()).toEqual([]);
  stop();
});

it('partage recettes et courses en temps réel entre deux appareils', async () => {
  const { anne, bruno } = await createShared();
  const recipes = latest<Recipe[]>();
  const shopping = latest<ShoppingData>();
  const stops = [
    bruno.recipes.watch('foyer', recipes.set, unexpected),
    bruno.shopping.watch('foyer', shopping.set, unexpected),
  ];
  await vi.waitFor(() => expect(shopping.get()).toEqual({ selection: [], extras: [], checks: [] }));

  const cake = recipe({ id: 'cake', title: 'Cake', lastCooked: '2023-08', cookedOn: ['2023-08'] });
  anne.recipes.save('foyer', cake);
  await vi.waitFor(() => expect(recipes.get()).toEqual([cake]));

  anne.recipes.addCooked('foyer', 'cake', '2026-12-23');
  anne.recipes.setFreeNote('foyer', 'cake', 'Moins de sucre');
  await vi.waitFor(() =>
    expect(recipes.get()?.[0]).toMatchObject({
      lastCooked: '2026-12-23',
      cookedOn: ['2023-08', '2026-12-23'],
      freeNote: 'Moins de sucre',
    }),
  );

  anne.shopping.select('foyer', { recipeId: 'cake', servings: 4 });
  anne.shopping.addExtra('foyer', { id: 'a', name: 'Éponges' });
  anne.shopping.check('foyer', { key: 'farine', signature: '100 g', by: 'anne' });
  await vi.waitFor(() =>
    expect(shopping.get()).toEqual({
      selection: [{ recipeId: 'cake', servings: 4 }],
      extras: [{ id: 'a', name: 'Éponges' }],
      checks: [{ key: 'farine', signature: '100 g', by: 'anne' }],
    }),
  );

  bruno.shopping.clear('foyer', shopping.get() as ShoppingData);
  await vi.waitFor(() => expect(shopping.get()).toEqual({ selection: [], extras: [], checks: [] }));
  expect(await anne.monitor.flush(5000)).toEqual({ ok: true, value: undefined });
  stops.forEach((stop) => stop());
});

it('importe plus d’un lot et annonce l’avancement', async () => {
  const anne = device('anne');
  await anne.households.create(household('anne'));
  const many = Array.from({ length: 230 }, (_, index) => recipe({ id: `r${index}` }));
  const progress: number[] = [];
  expect(await anne.recipes.saveAll('foyer', many, (done) => progress.push(done))).toMatchObject({
    ok: true,
  });
  expect(progress).toEqual([100, 200, 230]);
});

it('traduit un refus des règles et le signale', async () => {
  await createShared();
  const carla = device('carla');
  const errors = latest<{ code: string }>();
  const stop = carla.recipes.watch('foyer', () => {}, errors.set);
  await vi.waitFor(() => expect(errors.get()).toEqual({ code: 'sync-permission-denied' }));
  carla.recipes.setFreeNote('foyer', 'cake', 'x');
  await vi.waitFor(() =>
    expect(carla.monitor.getSnapshot().error).toEqual({ code: 'sync-permission-denied' }),
  );
  stop();
});
