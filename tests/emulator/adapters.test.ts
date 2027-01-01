import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { extra } from '@tests/support/fixtures';
import { household, recipe } from '@tests/support/fixturesFirestore';
import { recipeReading } from '@tests/support/recipeReading';
import {
  disableNetwork,
  doc,
  type Firestore,
  getDoc,
  memoryLocalCache,
  memoryLruGarbageCollector,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { FirestoreBase } from '@/adapters/firestore/repositories/FirestoreBase';
import { FirestoreHouseholds } from '@/adapters/firestore/repositories/FirestoreHouseholds';
import { FirestoreRecipes } from '@/adapters/firestore/repositories/FirestoreRecipes';
import { FirestoreShopping } from '@/adapters/firestore/repositories/FirestoreShopping';
import { FirestoreWeek } from '@/adapters/firestore/repositories/FirestoreWeek';
import { FirestoreWriter } from '@/adapters/firestore/sync/FirestoreWriter';
import { RecipeCodec } from '@/adapters/recipes/RecipeCodec';
import { BrowserSyncMarks } from '@/adapters/storage/BrowserSyncMarks';
import type { Household } from '@/core/domain/household/model';
import type { Recipe } from '@/core/domain/recipe/model';
import type { RecipeCollection } from '@/core/domain/recipe-book/interface';
import { RecipeBook } from '@/core/domain/recipe-book/RecipeBook';
import type { ShoppingData } from '@/core/domain/shopping/model';
import type { WeekRecipe } from '@/core/domain/week/interface';
import type { AppError } from '@/core/shared/errors';
import { SyncMonitor } from '@/core/store/SyncMonitor';

const TOKEN = 'k3Jd9xQ2mZ7vN4pL8sT1wY6bR0cF5hGa';

let env: RulesTestEnvironment;

const DAY_MS = 24 * 3600 * 1000;

const memoryStorage = () => {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  };
};

const codec = new RecipeCodec(recipeReading);

/** Un appareil connecté : mêmes adapters que l'application. */
const device = (uid: string, now = () => new Date(), storage = memoryStorage()) => {
  const settings = {
    merge: true,
    localCache: memoryLocalCache({ garbageCollector: memoryLruGarbageCollector() }),
  };
  const db = env
    .authenticatedContext(uid, { email_verified: true })
    .firestore(settings) as unknown as Firestore;
  const monitor = new SyncMonitor();
  const writer = new FirestoreWriter(monitor);
  const open = () => db;
  return {
    goOffline: () => disableNetwork(db),
    monitor,
    base: new FirestoreBase(open, codec),
    households: new FirestoreHouseholds(open),
    recipes: new FirestoreRecipes(open, writer, new BrowserSyncMarks(storage), now, codec),
    shopping: new FirestoreShopping(open, writer),
    week: new FirestoreWeek(open, writer),
  };
};

const latest = <T>() => {
  let value: T | undefined;
  return { set: (next: T) => (value = next), get: () => value };
};

/** Ce qu'affiche un foyer, assemblé comme dans KitchenStore. */
const watchBook = (
  recipes: FirestoreRecipes,
  onChange: (collection: RecipeCollection) => void,
  onError: (error: AppError) => void,
) => recipes.watch('foyer', (sources) => onChange(new RecipeBook(sources, []).collection), onError);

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
        watchBook(
          anne.recipes,
          ({ recipes: all }) => recipes.set(all),
          (error) => errors.push(error),
        );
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
    watchBook(bruno.recipes, ({ recipes: all }) => recipes.set(all), unexpected),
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
  anne.shopping.addExtra('foyer', extra());
  anne.shopping.check('foyer', { key: 'farine', signature: '100 g', by: 'anne' });
  await vi.waitFor(() =>
    expect(shopping.get()).toEqual({
      selection: [{ recipeId: 'cake', servings: 4 }],
      extras: [extra()],
      checks: [{ key: 'farine', signature: '100 g', by: 'anne' }],
    }),
  );

  const missing = [
    extra(),
    extra({ id: 'farine', name: 'farine', amounts: [{ quantity: 200, unit: 'g' }] }),
    extra({ id: 'oeuf', name: 'œuf', amounts: [{ quantity: 2, unit: null }] }),
  ];
  bruno.shopping.clear('foyer', shopping.get() as ShoppingData, missing);
  await vi.waitFor(() => {
    const kept = shopping.get();
    expect(kept).toMatchObject({ selection: [], checks: [] });
    expect([...(kept?.extras ?? [])].sort((a, b) => a.id.localeCompare(b.id))).toEqual(missing);
  });

  bruno.shopping.clear('foyer', shopping.get() as ShoppingData, []);
  await vi.waitFor(() => expect(shopping.get()).toEqual({ selection: [], extras: [], checks: [] }));
  expect(await anne.monitor.flush(5000)).toEqual({ ok: true, value: undefined });
  stops.forEach((stop) => stop());
});

it('partage la semaine : changer les portions garde le repas prévu', async () => {
  const { anne, bruno } = await createShared();
  const week = latest<WeekRecipe[]>();
  const stop = bruno.week.watch('foyer', week.set, unexpected);
  await vi.waitFor(() => expect(week.get()).toEqual([]));

  anne.week.keep('foyer', 'cake', 2);
  await vi.waitFor(() => expect(week.get()).toEqual([{ recipeId: 'cake', servings: 2, slot: null }]));

  const slot = { day: '2026-12-28', meal: 'gouter' } as const;
  anne.week.place('foyer', { recipeId: 'cake', servings: 2, slot });
  anne.week.keep('foyer', 'cake', 4);
  await vi.waitFor(() => expect(week.get()).toEqual([{ recipeId: 'cake', servings: 4, slot }]));

  bruno.week.remove('foyer', 'cake');
  await vi.waitFor(() => expect(week.get()).toEqual([]));
  stop();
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
  const stop = watchBook(carla.recipes, () => {}, errors.set);
  await vi.waitFor(() => expect(errors.get()).toEqual({ code: 'sync-permission-denied' }));
  carla.recipes.setFreeNote('foyer', 'cake', 'x');
  await vi.waitFor(() =>
    expect(carla.monitor.getSnapshot().error).toEqual({ code: 'sync-permission-denied' }),
  );
  stop();
});

describe('lecture des seuls changements', () => {
  const titles = (recipes: Recipe[] | undefined) => recipes?.map(({ title }) => title).sort();

  /** Modification que le suivi ignore : la voir prouve que tout a été relu. */
  const changeUnseen = (id: string, title: string) =>
    env.withSecurityRulesDisabled((context) =>
      updateDoc(doc(context.firestore() as unknown as Firestore, 'households/foyer/recipes', id), { title }),
    );

  const read = async (recipes: FirestoreRecipes, expected: string[]) => {
    const seen = latest<Recipe[]>();
    const stop = watchBook(recipes, ({ recipes: all }) => seen.set(all), unexpected);
    await vi.waitFor(() => expect(titles(seen.get())).toEqual(expected));
    return { seen, stop };
  };

  const settle = () => new Promise((resolve) => setTimeout(resolve, 500));

  it('à la réouverture, ne relit pas ce qui n’a pas changé et reçoit le reste', async () => {
    const { anne, bruno } = await createShared();
    await anne.recipes.saveAll(
      'foyer',
      [recipe({ id: 'a', title: 'A' }), recipe({ id: 'b', title: 'B' }), recipe({ id: 'c', title: 'C' })],
      () => {},
    );
    const first = await read(bruno.recipes, ['A', 'B', 'C']);
    await settle();
    first.stop();

    await changeUnseen('a', 'A relu');
    anne.recipes.save('foyer', recipe({ id: 'b', title: 'B modifié' }));
    anne.recipes.remove('foyer', 'c');
    anne.recipes.save('foyer', recipe({ id: 'd', title: 'D' }));
    await anne.monitor.flush(5000);

    const second = await read(bruno.recipes, ['A', 'B modifié', 'D']);
    second.stop();
  });

  it('lit les recettes enregistrées avant le suivi, une seule fois', async () => {
    const { bruno } = await createShared();
    const { id: _id, ...stored } = recipe({ id: 'a', title: 'A' });
    await env.withSecurityRulesDisabled((context) =>
      setDoc(doc(context.firestore() as unknown as Firestore, 'households/foyer/recipes/a'), stored),
    );
    const first = await read(bruno.recipes, ['A']);
    await settle();
    first.stop();
    await changeUnseen('a', 'A relu');
    const second = await read(bruno.recipes, ['A']);
    await settle();
    expect(titles(second.seen.get())).toEqual(['A']);
    second.stop();
  });

  it('une longue liste reçue, continue de suivre les changements', async () => {
    const { anne, bruno } = await createShared();
    const many = Array.from({ length: 60 }, (_, index) => recipe({ id: `r${index}`, title: `R${index}` }));
    await anne.recipes.saveAll('foyer', many, () => {});
    const { seen, stop } = await read(bruno.recipes, many.map(({ title }) => title).sort());
    await settle();
    anne.recipes.remove('foyer', 'r0');
    anne.recipes.save('foyer', recipe({ id: 'r1', title: 'Modifiée' }));
    await vi.waitFor(() => {
      expect(seen.get()).toHaveLength(59);
      expect(titles(seen.get())).toContain('Modifiée');
    });
    stop();
  });

  it('relit tout une fois par mois', async () => {
    let today = new Date();
    const anne = device('anne', () => today);
    await anne.households.create(household('anne'));
    await anne.recipes.saveAll('foyer', [recipe({ id: 'a', title: 'A' })], () => {});
    const first = await read(anne.recipes, ['A']);
    await settle();
    first.stop();
    await changeUnseen('a', 'A relu');
    today = new Date(today.getTime() + 31 * DAY_MS);
    const second = await read(anne.recipes, ['A relu']);
    second.stop();
  });

  it('un carnet connu vide s’ouvre sans réseau, même après un mois', async () => {
    let today = new Date();
    const anne = device('anne', () => today);
    await anne.households.create(household('anne'));
    const first = await read(anne.recipes, []);
    await settle();
    first.stop();
    today = new Date(today.getTime() + 31 * DAY_MS);
    await anne.goOffline();
    const second = await read(anne.recipes, []);
    second.stop();
  });

  it('un appareil qui a perdu ses recettes ne montre pas un carnet vide', async () => {
    const storage = memoryStorage();
    const anne = device('anne', undefined, storage);
    await anne.households.create(household('anne'));
    await anne.recipes.saveAll('foyer', [recipe({ id: 'a', title: 'A' })], () => {});
    const first = await read(anne.recipes, ['A']);
    await settle();
    first.stop();
    const emptied = device('anne', undefined, storage);
    await emptied.goOffline();
    const seen = latest<Recipe[]>();
    const stop = watchBook(emptied.recipes, ({ recipes: all }) => seen.set(all), unexpected);
    await settle();
    expect(seen.get()).toBeUndefined();
    stop();
  });

  it('garde les notes des anciennes fiches quand on en ajoute, puis les range à part', async () => {
    const { anne, bruno } = await createShared();
    const old = recipe({
      id: 'a',
      title: 'A',
      notes: ['Fiche'],
      lastCooked: '2023-08',
      cookedOn: ['2023-08'],
    });
    const { id: _id, ...stored } = old;
    const path = 'households/foyer/recipes/a';
    await env.withSecurityRulesDisabled((context) =>
      setDoc(doc(context.firestore() as unknown as Firestore, path), stored),
    );
    const { seen, stop } = await read(bruno.recipes, ['A']);
    anne.recipes.addCooked('foyer', 'a', '2026-12-25');
    anne.recipes.setFreeNote('foyer', 'a', 'Bien');
    const expected = {
      ...old,
      freeNote: 'Bien',
      lastCooked: '2026-12-25',
      cookedOn: ['2023-08', '2026-12-25'],
    };
    await vi.waitFor(() => expect(seen.get()).toEqual([expected]));

    anne.recipes.save('foyer', { ...expected, title: 'A2' });
    await vi.waitFor(() => expect(seen.get()).toEqual([{ ...expected, title: 'A2' }]));
    await env.withSecurityRulesDisabled(async (context) => {
      const saved = await getDoc(doc(context.firestore() as unknown as Firestore, path));
      expect(saved.get('notes')).toBeUndefined();
    });
    stop();
  });

  it('une recette supprimée puis restaurée ne retrouve pas ses anciennes notes', async () => {
    const { anne, bruno } = await createShared();
    anne.recipes.save('foyer', recipe({ id: 'a', title: 'A', freeNote: 'Ancienne' }));
    const { seen, stop } = await read(bruno.recipes, ['A']);
    anne.recipes.remove('foyer', 'a');
    await vi.waitFor(() => expect(seen.get()).toEqual([]));
    anne.recipes.save('foyer', recipe({ id: 'a', title: 'A' }));
    await vi.waitFor(() => expect(seen.get()).toEqual([recipe({ id: 'a', title: 'A' })]));
    stop();
  });

  it('ne laisse rien du suivi dans les recettes', async () => {
    const { anne, bruno } = await createShared();
    const cake = recipe({ id: 'cake' });
    anne.recipes.save('foyer', cake);
    const seen = latest<Recipe[]>();
    const stop = watchBook(bruno.recipes, ({ recipes: all }) => seen.set(all), unexpected);
    await vi.waitFor(() => expect(seen.get()).toEqual([cake]));
    stop();
  });
});

describe('base commune', () => {
  const makeAdmin = (uid: string) =>
    env.withSecurityRulesDisabled((context) =>
      setDoc(doc(context.firestore() as unknown as Firestore, 'admins', uid), {}),
    );

  it('un autre foyer la voit, la modifie ou la masque chez lui seul', async () => {
    await makeAdmin('carla');
    const carla = device('carla');
    const { anne } = await createShared();
    expect(await carla.base.isAdmin('carla')).toBe(true);
    expect(await anne.base.isAdmin('anne')).toBe(false);
    const [a, b] = [recipe({ id: 'a', title: 'A' }), recipe({ id: 'b', title: 'B' })];
    expect(await carla.base.publish([a, b], () => {})).toMatchObject({ ok: true });
    expect(await anne.base.publish([a], () => {})).toMatchObject({ ok: false });

    const seen = latest<RecipeCollection>();
    const stop = watchBook(anne.recipes, seen.set, unexpected);
    await vi.waitFor(() => expect(seen.get()).toMatchObject({ recipes: [a, b], ownIds: [] }));

    anne.recipes.save('foyer', { ...a, title: 'A maison' });
    anne.recipes.hide('foyer', 'b');
    anne.recipes.setFreeNote('foyer', 'a', 'Bien');
    await vi.waitFor(() =>
      expect(seen.get()).toEqual({
        recipes: [{ ...a, title: 'A maison', freeNote: 'Bien' }],
        base: [a, b],
        ownIds: ['a'],
        hiddenIds: ['b'],
        friendRecipes: [],
      }),
    );

    anne.recipes.show('foyer', 'b');
    anne.recipes.restore('foyer', { ...a, freeNote: 'Bien' });
    await vi.waitFor(() =>
      expect(seen.get()).toEqual({
        recipes: [{ ...a, freeNote: 'Bien' }, b],
        base: [a, b],
        ownIds: [],
        hiddenIds: [],
        friendRecipes: [],
      }),
    );

    await carla.base.publish([{ ...a, title: 'A corrigé' }], () => {});
    await vi.waitFor(() => expect(seen.get()?.recipes[0]?.title).toBe('A corrigé'));

    anne.recipes.hide('foyer', 'b');
    await vi.waitFor(() => expect(seen.get()?.hiddenIds).toEqual(['b']));
    await carla.base.withdraw('b');
    await vi.waitFor(() => expect(seen.get()).toMatchObject({ base: [{ id: 'a' }], hiddenIds: [] }));
    stop();
  });
});
