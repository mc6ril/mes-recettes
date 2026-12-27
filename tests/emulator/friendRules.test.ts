import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  type Firestore,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';

const [ANNE, BRUNO, CARLA, DAVID] = ['anne', 'bruno', 'carla', 'david'] as const;
const TOKEN = 'k3Jd9xQ2mZ7vN4pL8sT1wY6bR0cF5hGa';
const HOUR = 3600 * 1000;
const NORTH_AT_SOUTH = 'households/sud/friends/nord';
const SOUTH_AT_NORTH = 'households/nord/friends/sud';

let env: RulesTestEnvironment;

const as = (uid: string, verified = true): Firestore =>
  env
    .authenticatedContext(uid, { email: `${uid}@Exemple.fr`, email_verified: verified })
    .firestore() as unknown as Firestore;

const seed = (write: (db: Firestore) => Promise<unknown>) =>
  env.withSecurityRulesDisabled(async (context) => {
    await write(context.firestore() as unknown as Firestore);
  });

const home = (...memberIds: string[]) => ({
  name: 'Foyer',
  ownerId: memberIds[0],
  memberIds,
  memberNames: Object.fromEntries(memberIds.map((id) => [id, id])),
  createdAt: Timestamp.now(),
});

const invitation = (overrides = {}) => ({
  householdId: 'nord',
  householdName: 'Nord',
  createdAt: Timestamp.now(),
  expiresAt: Timestamp.fromMillis(Date.now() + HOUR),
  usedBy: null,
  ...overrides,
});

const shelf = (overrides = {}) => ({
  name: 'Foyer',
  recipes: {},
  awaiting: false,
  invitation: TOKEN,
  ...overrides,
});

const becomeFriends = () =>
  seed(async (db) => {
    await setDoc(doc(db, NORTH_AT_SOUTH), shelf({ recipes: { cake: '{}' } }));
    await setDoc(doc(db, SOUTH_AT_NORTH), shelf({ recipes: { soupe: '{}' }, awaiting: true }));
  });

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-recettes',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  await seed(async (db) => {
    await setDoc(doc(db, 'households/nord'), home(ANNE, BRUNO));
    await setDoc(doc(db, 'households/sud'), home(CARLA));
    await setDoc(doc(db, 'households/tiers'), home(DAVID));
    await setDoc(doc(db, 'friendInvitations', TOKEN), invitation());
  });
});

afterAll(() => env.cleanup());

describe('lien entre foyers', () => {
  const link = (uid: string, overrides = {}, token = `${TOKEN}x`) =>
    setDoc(
      doc(as(uid), 'friendInvitations', token),
      invitation({ createdAt: serverTimestamp(), ...overrides }),
    );

  it('un membre en crée un pour son foyer, sans nommer personne', async () => {
    await assertSucceeds(link(BRUNO));
    await assertFails(link(CARLA));
    await assertFails(link(ANNE, { invitedBy: ANNE }, `${TOKEN}y`));
    await assertFails(link(ANNE, { usedBy: 'sud' }, `${TOKEN}y`));
    await assertFails(link(ANNE, { householdName: '' }, `${TOKEN}y`));
    await assertFails(
      link(ANNE, { expiresAt: Timestamp.fromMillis(Date.now() + 9 * 24 * HOUR) }, `${TOKEN}y`),
    );
    await assertFails(link(ANNE, {}, 'court'));
  });

  it('se lit quand on le connaît, ne se liste ni ne s’efface', async () => {
    await assertSucceeds(getDoc(doc(as(CARLA), 'friendInvitations', TOKEN)));
    await assertFails(getDoc(doc(as(CARLA, false), 'friendInvitations', TOKEN)));
    await assertFails(getDocs(collection(as(CARLA), 'friendInvitations')));
    await assertFails(deleteDoc(doc(as(ANNE), 'friendInvitations', TOKEN)));
  });
});

describe('devenir amis', () => {
  type Step = 'invitation' | 'chez-nord' | 'chez-sud';

  const accept = (
    uid: string,
    {
      steps = ['invitation', 'chez-nord', 'chez-sud'],
      guest = 'sud',
      atNorth = {},
      atGuest = {},
    }: { steps?: Step[]; guest?: string; atNorth?: object; atGuest?: object } = {},
  ) => {
    const db = as(uid);
    const batch = writeBatch(db);
    if (steps.includes('invitation')) {
      batch.update(doc(db, 'friendInvitations', TOKEN), { usedBy: guest });
    }
    if (steps.includes('chez-nord')) {
      batch.set(
        doc(db, 'households/nord/friends', guest),
        shelf({ recipes: { soupe: '{}' }, awaiting: true, ...atNorth }),
      );
    }
    if (steps.includes('chez-sud')) {
      batch.set(doc(db, 'households', guest, 'friends/nord'), shelf(atGuest));
    }
    return batch.commit();
  };

  it('un membre accepte, une seule fois', async () => {
    await assertSucceeds(accept(CARLA));
    await assertFails(accept(CARLA));
    await assertFails(accept(DAVID, { guest: 'tiers' }));
  });

  it('exige l’invitation et les deux documents dans le même lot', async () => {
    await assertFails(accept(CARLA, { steps: ['chez-nord', 'chez-sud'] }));
    await assertFails(accept(CARLA, { steps: ['invitation'] }));
    await assertFails(accept(CARLA, { steps: ['invitation', 'chez-nord'] }));
    await assertFails(accept(CARLA, { steps: ['invitation', 'chez-sud'] }));
  });

  it('refuse un lien expiré', async () => {
    await seed((db) =>
      setDoc(
        doc(db, 'friendInvitations', TOKEN),
        invitation({ expiresAt: Timestamp.fromMillis(Date.now() - HOUR) }),
      ),
    );
    await assertFails(accept(CARLA));
  });

  it('refuse d’agir pour un foyer qui n’est pas le sien, ou avec le sien', async () => {
    await assertFails(accept(DAVID));
    await assertFails(accept(ANNE, { guest: 'nord' }));
  });

  it('n’attribue à l’autre foyer aucune recette et réclame les siennes', async () => {
    await assertFails(accept(CARLA, { atGuest: { recipes: { cake: '{}' } } }));
    await assertFails(accept(CARLA, { atGuest: { awaiting: true } }));
    await assertFails(accept(CARLA, { atNorth: { awaiting: false } }));
    await assertFails(accept(CARLA, { atNorth: { name: '' } }));
    await assertFails(accept(CARLA, { atNorth: { membres: [CARLA] } }));
  });

  it('un même lien ne lie pas un second foyer dans le même lot', async () => {
    await seed((db) => setDoc(doc(db, 'households/second'), home(CARLA)));
    const db = as(CARLA);
    const batch = writeBatch(db);
    batch.update(doc(db, 'friendInvitations', TOKEN), { usedBy: 'sud' });
    for (const guest of ['sud', 'second']) {
      batch.set(doc(db, 'households/nord/friends', guest), shelf({ awaiting: true }));
      batch.set(doc(db, 'households', guest, 'friends/nord'), shelf());
    }
    await assertFails(batch.commit());
  });

  it('un lien d’ami ne rend pas membre', async () => {
    const db = as(CARLA);
    const batch = writeBatch(db);
    batch.update(doc(db, 'friendInvitations', TOKEN), { usedBy: 'sud' });
    batch.update(doc(db, 'households/nord'), {
      memberIds: [ANNE, BRUNO, CARLA],
      [`memberNames.${CARLA}`]: 'Carla',
      lastInvitation: TOKEN,
    });
    await assertFails(batch.commit());
  });

  it('une invitation de membre ne rend pas ami', async () => {
    const other = `${TOKEN}m`;
    await seed((db) => setDoc(doc(db, 'invitations', other), { ...invitation(), invitedBy: ANNE }));
    const db = as(CARLA);
    const batch = writeBatch(db);
    batch.update(doc(db, 'invitations', other), { usedBy: CARLA });
    batch.set(doc(db, SOUTH_AT_NORTH), shelf({ awaiting: true, invitation: other }));
    batch.set(doc(db, NORTH_AT_SOUTH), shelf({ invitation: other }));
    await assertFails(batch.commit());
  });
});

describe('demande par e-mail', () => {
  const ASKED = `${TOKEN}e`;
  const EMAIL = 'carla@exemple.fr';
  const INVITATION = `friendInvitations/${ASKED}`;
  const COPY = `households/nord/friendRequests/${ASKED}`;
  const expiresAt = Timestamp.fromMillis(Date.now() + HOUR);

  const ask = (uid: string, overrides = {}, copy: object | null = { email: EMAIL, expiresAt }) => {
    const db = as(uid);
    const batch = writeBatch(db);
    batch.set(
      doc(db, INVITATION),
      invitation({ createdAt: serverTimestamp(), expiresAt, email: EMAIL, ...overrides }),
    );
    if (copy) {
      batch.set(doc(db, COPY), copy);
    }
    return batch.commit();
  };

  const asked = () =>
    seed(async (db) => {
      await setDoc(doc(db, INVITATION), invitation({ expiresAt, email: EMAIL }));
      await setDoc(doc(db, COPY), { email: EMAIL, expiresAt });
    });

  const withdraw = (uid: string) => {
    const db = as(uid);
    const batch = writeBatch(db);
    batch.delete(doc(db, INVITATION));
    batch.delete(doc(db, COPY));
    return batch.commit();
  };

  const accept = (uid: string, guest: string, used: object = { email: deleteField() }) => {
    const db = as(uid);
    const batch = writeBatch(db);
    batch.update(doc(db, INVITATION), { usedBy: guest, ...used });
    batch.delete(doc(db, COPY));
    batch.set(doc(db, 'households/nord/friends', guest), shelf({ awaiting: true, invitation: ASKED }));
    batch.set(doc(db, 'households', guest, 'friends/nord'), shelf({ invitation: ASKED }));
    return batch.commit();
  };

  it('un membre l’envoie, avec sa copie dans le foyer', async () => {
    await assertFails(ask(CARLA));
    await assertFails(ask(ANNE, {}, null));
    await assertFails(ask(ANNE, {}, { email: 'autre@exemple.fr', expiresAt }));
    await assertFails(ask(ANNE, {}, { email: EMAIL, expiresAt, note: 'x' }));
    await assertFails(ask(ANNE, { email: 'Carla@exemple.fr' }, { email: 'Carla@exemple.fr', expiresAt }));
    await assertFails(ask(ANNE, { email: 'carla' }, { email: 'carla', expiresAt }));
    await assertFails(setDoc(doc(as(ANNE), COPY), { email: EMAIL, expiresAt }));
    await assertSucceeds(ask(BRUNO));
  });

  it('seule la personne invitée la trouve, avec une adresse confirmée', async () => {
    await asked();
    const find = (uid: string, email: string, verified = true) =>
      getDocs(
        query(
          collection(as(uid, verified), 'friendInvitations'),
          where('email', '==', email),
          where('usedBy', '==', null),
        ),
      );
    await assertSucceeds(find(CARLA, EMAIL));
    await assertFails(find(CARLA, EMAIL, false));
    await assertFails(find(DAVID, EMAIL));
    await assertFails(find(ANNE, EMAIL));
    await assertSucceeds(getDoc(doc(as(CARLA), INVITATION)));
    await assertFails(getDoc(doc(as(DAVID), INVITATION)));
    await assertSucceeds(getDoc(doc(as(CARLA), 'friendInvitations/inconnu')));
  });

  it('le foyer relit ses demandes, personne d’autre', async () => {
    await asked();
    await assertSucceeds(getDocs(collection(as(BRUNO), 'households/nord/friendRequests')));
    await assertFails(getDocs(collection(as(CARLA), 'households/nord/friendRequests')));
  });

  it('seule la personne invitée accepte, et son adresse s’efface', async () => {
    await asked();
    await assertFails(accept(DAVID, 'tiers'));
    await assertFails(accept(CARLA, 'sud', {}));
    await assertFails(accept(CARLA, 'sud', { email: 'autre@exemple.fr' }));
    await assertSucceeds(accept(CARLA, 'sud'));
    await assertFails(accept(CARLA, 'sud'));
  });

  it('le foyer l’annule', async () => {
    await asked();
    await assertFails(withdraw(DAVID));
    await assertSucceeds(withdraw(BRUNO));
  });

  it('la personne invitée la refuse', async () => {
    await asked();
    await assertSucceeds(withdraw(CARLA));
  });
});

describe('entre amis', () => {
  beforeEach(becomeFriends);

  it('chaque foyer lit ce que l’autre partage, un tiers ne lit rien', async () => {
    await assertSucceeds(getDocs(collection(as(CARLA), 'households/sud/friends')));
    await assertSucceeds(getDocs(collection(as(BRUNO), 'households/nord/friends')));
    for (const db of [as(DAVID), as(CARLA, false)]) {
      await assertFails(getDocs(collection(db, 'households/sud/friends')));
      await assertFails(getDoc(doc(db, NORTH_AT_SOUTH)));
    }
  });

  it('un ami n’accède à rien d’autre', async () => {
    const db = as(CARLA);
    await assertFails(getDoc(doc(db, 'households/nord')));
    for (const part of ['recipes', 'notebook', 'selection', 'extras', 'checks', 'friends']) {
      await assertFails(getDocs(collection(db, 'households/nord', part)));
    }
    await assertFails(
      setDoc(doc(db, 'households/nord/notebook/cake'), { freeNote: 'x', updatedAt: serverTimestamp() }),
    );
  });

  it('seul l’auteur change ses recettes et son nom', async () => {
    const change = { name: 'Nord', 'recipes.cake': deleteField(), 'recipes.tarte': '{}' };
    await assertFails(updateDoc(doc(as(CARLA), NORTH_AT_SOUTH), change));
    await assertFails(updateDoc(doc(as(DAVID), NORTH_AT_SOUTH), change));
    await assertSucceeds(updateDoc(doc(as(BRUNO), NORTH_AT_SOUTH), change));
    await assertFails(updateDoc(doc(as(ANNE), NORTH_AT_SOUTH), { invitation: 'x' }));
    await assertFails(updateDoc(doc(as(ANNE), NORTH_AT_SOUTH), { recipes: 'x' }));
    await assertFails(updateDoc(doc(as(ANNE), NORTH_AT_SOUTH), { awaiting: true }));
  });

  it('seul le lecteur répond, dans un seul sens', async () => {
    await assertFails(updateDoc(doc(as(CARLA), SOUTH_AT_NORTH), { awaiting: false }));
    await assertFails(updateDoc(doc(as(ANNE), SOUTH_AT_NORTH), { awaiting: false, name: 'x' }));
    await assertSucceeds(updateDoc(doc(as(ANNE), SOUTH_AT_NORTH), { awaiting: false }));
    await assertSucceeds(updateDoc(doc(as(BRUNO), SOUTH_AT_NORTH), { awaiting: false }));
    await assertFails(updateDoc(doc(as(ANNE), SOUTH_AT_NORTH), { awaiting: true }));
  });

  it('un ancien membre perd l’accès', async () => {
    await assertSucceeds(
      updateDoc(doc(as(BRUNO), 'households/nord'), { memberIds: [ANNE], memberNames: { [ANNE]: ANNE } }),
    );
    await assertFails(getDocs(collection(as(BRUNO), 'households/nord/friends')));
    await assertFails(updateDoc(doc(as(BRUNO), NORTH_AT_SOUTH), { name: 'x' }));
    await assertFails(updateDoc(doc(as(BRUNO), SOUTH_AT_NORTH), { awaiting: false }));
  });

  const end = (uid: string) => {
    const db = as(uid);
    const batch = writeBatch(db);
    batch.delete(doc(db, NORTH_AT_SOUTH));
    batch.delete(doc(db, SOUTH_AT_NORTH));
    return batch.commit();
  };

  it('l’un des deux y met fin, des deux côtés à la fois', async () => {
    await assertFails(end(DAVID));
    await assertFails(deleteDoc(doc(as(CARLA), NORTH_AT_SOUTH)));
    await assertFails(deleteDoc(doc(as(CARLA), SOUTH_AT_NORTH)));
    await assertSucceeds(end(CARLA));
    await assertFails(getDoc(doc(as(CARLA), SOUTH_AT_NORTH)));
    await assertFails(updateDoc(doc(as(ANNE), NORTH_AT_SOUTH), { name: 'x' }));
    await assertFails(setDoc(doc(as(ANNE), NORTH_AT_SOUTH), shelf()));
  });
});
