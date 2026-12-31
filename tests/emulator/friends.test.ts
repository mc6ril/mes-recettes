import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { recipe } from '@tests/support/fixtures';
import {
  doc,
  type Firestore,
  getDoc,
  memoryLocalCache,
  memoryLruGarbageCollector,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { FirestoreFriends } from '@/adapters/firestore/repositories/FirestoreFriends';
import { FirestoreHouseholds } from '@/adapters/firestore/repositories/FirestoreHouseholds';
import { FirestoreWriter } from '@/adapters/firestore/sync/FirestoreWriter';
import type {
  Friend,
  FriendInvitation,
  SentRequest,
  SharingHousehold,
} from '@/core/domain/friends/interface';
import { SharedRecipes } from '@/core/domain/friends/SharedRecipes';
import type { Recipe } from '@/core/domain/recipe/model';
import { RecipeCodec } from '@/core/domain/recipe-storage/RecipeCodec';
import type { AppError } from '@/core/shared/errors';
import { SyncMonitor } from '@/core/store/SyncMonitor';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

const TOKEN = 'k3Jd9xQ2mZ7vN4pL8sT1wY6bR0cF5hGa';

let env: RulesTestEnvironment;

const device = (uid: string) => {
  const settings = {
    merge: true,
    localCache: memoryLocalCache({ garbageCollector: memoryLruGarbageCollector() }),
  };
  const db = env
    .authenticatedContext(uid, { email: `${uid}@exemple.fr`, email_verified: true })
    .firestore(settings) as unknown as Firestore;
  const monitor = new SyncMonitor();
  const writer = new FirestoreWriter(monitor);
  const friends = new FirestoreFriends(() => db, writer, new RecipeCodec(kitchenLanguage));
  return { db, monitor, friends, households: new FirestoreHouseholds(() => db) };
};

const contentsOf = (recipes: Recipe[]) =>
  new SharedRecipes({ recipes, base: [], ownIds: recipes.map(({ id }) => id) }).contents;

const sharing = (id: string, recipes: Recipe[]): SharingHousehold => ({
  id,
  name: id,
  contents: contentsOf(recipes),
});

const follow = ({ friends }: ReturnType<typeof device>, householdId: string) => {
  const seen: { friends: Friend[] | null; error: AppError | null } = { friends: null, error: null };
  const stop = friends.watch(
    householdId,
    (next) => {
      seen.friends = next;
    },
    (error) => {
      seen.error = error;
    },
  );
  return { seen, stop };
};

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-recettes',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
beforeEach(() => env.clearFirestore());
afterAll(() => env.cleanup());

const households = async () => {
  const [anne, carla] = [device('anne'), device('carla')];
  await anne.households.create({
    id: 'nord',
    name: 'nord',
    ownerId: 'anne',
    memberIds: ['anne'],
    memberNames: { anne: 'Anne' },
  });
  await carla.households.create({
    id: 'sud',
    name: 'sud',
    ownerId: 'carla',
    memberIds: ['carla'],
    memberNames: { carla: 'Carla' },
  });
  return { anne, carla };
};

const invited = async () => {
  const { anne, carla } = await households();
  expect(
    await anne.friends.createInvitation({
      token: TOKEN,
      householdId: 'nord',
      householdName: 'nord',
      email: null,
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
    }),
  ).toMatchObject({ ok: true });
  const read = await carla.friends.readInvitation(TOKEN);
  if (!read.ok || !read.value) {
    throw new Error('invitation illisible');
  }
  return { anne, carla, invitation: read.value };
};

const soup = recipe({ id: 'soupe', title: 'Soupe' });
const pie = recipe({ id: 'tarte.aux prunes', title: 'Tarte' });

it('deux foyers deviennent amis, échangent leurs recettes, puis se séparent', async () => {
  const { anne, carla, invitation } = await invited();
  const [north, south] = [follow(anne, 'nord'), follow(carla, 'sud')];
  expect(invitation).toMatchObject({ householdId: 'nord', householdName: 'nord', usedBy: null });
  expect(await carla.friends.accept(invitation, sharing('sud', [soup]))).toMatchObject({ ok: true });
  await vi.waitFor(() =>
    expect(north.seen.friends).toEqual([
      { id: 'sud', name: 'sud', recipes: [soup], awaiting: true, invitation: TOKEN },
    ]),
  );
  expect(south.seen.friends).toMatchObject([{ id: 'nord', recipes: [], awaiting: false }]);

  anne.friends.answer('sud', sharing('nord', [pie]));
  anne.friends.answer('sud', sharing('nord', [pie]));
  await vi.waitFor(() => expect(south.seen.friends?.[0]?.recipes).toEqual([pie]));
  await vi.waitFor(() => expect(north.seen.friends?.[0]?.awaiting).toBe(false));

  const changed = { ...pie, title: 'Tarte aux prunes' };
  const cake = recipe({ id: 'cake' });
  anne.friends.send('sud', 'nord', contentsOf([changed, cake]));
  await vi.waitFor(() => expect(south.seen.friends?.[0]?.recipes).toEqual([changed, cake]));
  anne.friends.send('sud', 'nord', new Map([['cake', null]]));
  await vi.waitFor(() => expect(south.seen.friends?.[0]?.recipes).toEqual([changed]));

  expect(await carla.friends.end('sud', 'nord')).toMatchObject({ ok: true });
  await vi.waitFor(() => expect([north.seen.friends, south.seen.friends]).toEqual([[], []]));
  anne.friends.send('sud', 'nord', contentsOf([cake]));
  await anne.monitor.flush(5000);
  expect(anne.monitor.getSnapshot()).toMatchObject({ pending: 0, error: null });
  north.stop();
  south.stop();
});

it('une demande par e-mail se voit des deux côtés, puis se retire ou s’accepte', async () => {
  const { anne, carla } = await households();
  const seen: { received: FriendInvitation[]; sent: SentRequest[]; errors: AppError[] } = {
    received: [],
    sent: [],
    errors: [],
  };
  const onError = (error: AppError) => seen.errors.push(error);
  const stops = [
    carla.friends.watchReceived('carla@exemple.fr', (next) => (seen.received = next), onError),
    anne.friends.watchSent('nord', (next) => (seen.sent = next), onError),
  ];
  const expiresAt = new Date(Date.now() + 3600_000).toISOString();
  const request = {
    token: TOKEN,
    householdId: 'nord',
    householdName: 'nord',
    email: 'carla@exemple.fr',
    expiresAt,
  };
  expect(await anne.friends.createInvitation(request)).toMatchObject({ ok: true });
  await vi.waitFor(() => expect(seen.received).toEqual([{ ...request, usedBy: null }]));
  await vi.waitFor(() => expect(seen.sent).toEqual([{ token: TOKEN, email: request.email, expiresAt }]));

  expect(await carla.friends.withdraw('nord', TOKEN)).toMatchObject({ ok: true });
  await vi.waitFor(() => expect([seen.received, seen.sent]).toEqual([[], []]));

  expect(await anne.friends.createInvitation(request)).toMatchObject({ ok: true });
  expect(await carla.friends.accept({ ...request, usedBy: null }, sharing('sud', [soup]))).toMatchObject({
    ok: true,
  });
  await vi.waitFor(() => expect([seen.received, seen.sent]).toEqual([[], []]));
  expect(await anne.friends.readInvitation(TOKEN)).toMatchObject({ value: { usedBy: 'sud', email: null } });
  expect(seen.errors).toEqual([]);
  for (const stop of stops) {
    stop();
  }
});

it('un compte supprimé ne laisse ni foyer, ni ami, ni adresse', async () => {
  const { anne, carla, invitation } = await invited();
  await carla.friends.accept(invitation, sharing('sud', [soup]));
  const expiresAt = new Date(Date.now() + 3600_000).toISOString();
  const ask = (from: typeof anne, householdId: string, email: string, token: string) =>
    from.friends.createInvitation({ token, householdId, householdName: householdId, email, expiresAt });
  await ask(anne, 'nord', 'paul@exemple.fr', `${TOKEN}1`);
  await ask(carla, 'sud', 'anne@exemple.fr', `${TOKEN}2`);
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore() as unknown as Firestore;
    const parts = ['recipes', 'notebook', 'selection', 'extras', 'checks'];
    await Promise.all(
      parts.flatMap((part) =>
        Array.from({ length: 30 }, (_, index) => setDoc(doc(db, 'households/nord', part, `d${index}`), {})),
      ),
    );
  });

  expect(await anne.households.listFor('anne')).toMatchObject({ ok: true, value: [{ id: 'nord' }] });
  expect(await anne.friends.endAll('nord')).toMatchObject({ ok: true });
  expect(await anne.households.erase('nord')).toMatchObject({ ok: true });
  expect(await anne.friends.forget('anne@exemple.fr')).toMatchObject({ ok: true });

  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    const paths = ['recipes', 'notebook', 'selection', 'extras', 'checks', 'friends', 'friendRequests'].map(
      (part) => `households/nord/${part}`,
    );
    for (const path of [...paths, 'households/sud/friends', 'households/sud/friendRequests']) {
      expect((await db.collection(path).get()).size, path).toBe(0);
    }
    expect((await db.collection('households').get()).docs.map(({ id }) => id)).toEqual(['sud']);
    expect((await db.collection('friendInvitations').where('email', '>', '').get()).size).toBe(0);
  });
});

it('un propriétaire qui part confie le foyer à un autre membre', async () => {
  const { anne } = await households();
  await env.withSecurityRulesDisabled((context) =>
    updateDoc(doc(context.firestore() as unknown as Firestore, 'households/nord'), {
      memberIds: ['anne', 'bruno'],
      memberNames: { anne: 'Anne', bruno: 'Bruno' },
    }),
  );
  const listed = await anne.households.listFor('anne');
  const home = listed.ok ? listed.value[0] : undefined;
  if (!home) {
    throw new Error('foyer absent');
  }
  expect(await anne.households.handOver(home, 'bruno')).toMatchObject({ ok: true });
  expect(await device('bruno').households.listFor('bruno')).toMatchObject({
    value: [{ ownerId: 'bruno', memberIds: ['bruno'], memberNames: { bruno: 'Bruno' } }],
  });
});

it('un lien ne sert qu’une fois', async () => {
  const { carla, invitation } = await invited();
  await carla.friends.accept(invitation, sharing('sud', []));
  expect(await carla.friends.readInvitation(TOKEN)).toMatchObject({ value: { usedBy: 'sud' } });
  expect(await carla.friends.accept(invitation, sharing('sud', []))).toMatchObject({
    error: { code: 'invitation-used' },
  });
  expect(await carla.friends.readInvitation('inconnu')).toEqual({ ok: true, value: null });
});

it('tient au plafond de taille, et une recette illisible n’empêche pas les autres', async () => {
  const { anne, carla, invitation } = await invited();
  const many = Array.from({ length: 260 }, (_, index) =>
    recipe({ id: `r${String(index).padStart(3, '0')}`, steps: ['é'.repeat(1700)] }),
  );
  const contents = contentsOf(many);
  expect(contents.size).toBeLessThan(260);
  expect(await carla.friends.accept(invitation, sharing('sud', []))).toMatchObject({ ok: true });
  anne.friends.answer('sud', { id: 'nord', name: 'nord', contents });
  expect(await anne.monitor.flush(10_000)).toMatchObject({ ok: true });
  expect(anne.monitor.getSnapshot().error).toBeNull();
  await updateDoc(doc(anne.db, 'households/sud/friends/nord'), 'recipes.pirate', '{"id":"pirate"}');
  const south = follow(carla, 'sud');
  await vi.waitFor(() => expect(south.seen.friends?.[0]?.recipes).toHaveLength(contents.size));
  south.stop();
});

it('annonce un refus au lieu de se taire', async () => {
  const { carla } = await invited();
  const { seen, stop } = follow(carla, 'nord');
  await vi.waitFor(() => expect(seen.error).toEqual({ code: 'sync-permission-denied' }));
  stop();
});

it('la base n’est pas touchée par une réponse à une amitié terminée', async () => {
  const { anne } = await invited();
  await env.withSecurityRulesDisabled((context) =>
    setDoc(doc(context.firestore() as unknown as Firestore, 'households/nord/friends/sud'), {
      name: 'sud',
      recipes: {},
      awaiting: true,
      invitation: TOKEN,
    }),
  );
  anne.friends.answer('sud', sharing('nord', [soup]));
  await anne.monitor.flush(5000);
  expect(anne.monitor.getSnapshot().error).toBeNull();
  await env.withSecurityRulesDisabled(async (context) => {
    const answered = await getDoc(
      doc(context.firestore() as unknown as Firestore, 'households/sud/friends/nord'),
    );
    expect(answered.exists()).toBe(false);
  });
});
