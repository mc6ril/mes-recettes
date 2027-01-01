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

/** A a créé le foyer, B en est membre, C est un inconnu inscrit. */
const [A, B, C] = ['anne', 'bruno', 'carla'] as const;
const TOKEN = 'k3Jd9xQ2mZ7vN4pL8sT1wY6bR0cF5hGa';
const HOUR = 3600 * 1000;

let env: RulesTestEnvironment;

const as = (uid: string, verified = true): Firestore =>
  env.authenticatedContext(uid, { email_verified: verified }).firestore() as unknown as Firestore;

const seed = (write: (db: Firestore) => Promise<unknown>) =>
  env.withSecurityRulesDisabled(async (context) => {
    await write(context.firestore() as unknown as Firestore);
  });

const recipeDoc = (overrides = {}) => ({
  title: 'Cake',
  category: 'Desserts',
  ingredients: [],
  steps: [],
  freeNote: '',
  updatedAt: serverTimestamp(),
  ...overrides,
});

const invitationDoc = (overrides = {}) => ({
  householdId: 'foyer',
  householdName: 'Chez nous',
  invitedBy: A,
  createdAt: Timestamp.now(),
  expiresAt: Timestamp.fromMillis(Date.now() + HOUR),
  usedBy: null,
  ...overrides,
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
    await setDoc(doc(db, 'households/foyer'), {
      name: 'Chez nous',
      ownerId: A,
      memberIds: [A, B],
      memberNames: { [A]: 'Anne', [B]: 'Bruno' },
      createdAt: Timestamp.now(),
    });
    await setDoc(doc(db, 'households/foyer/recipes/cake'), recipeDoc());
  });
});

afterAll(() => env.cleanup());

describe('données du foyer', () => {
  it('les membres lisent et écrivent', async () => {
    for (const uid of [A, B]) {
      await assertSucceeds(getDocs(collection(as(uid), 'households/foyer/recipes')));
      await assertSucceeds(
        updateDoc(doc(as(uid), 'households/foyer/recipes/cake'), {
          freeNote: 'Moins de sucre',
          updatedAt: serverTimestamp(),
        }),
      );
      await assertSucceeds(
        setDoc(doc(as(uid), 'households/foyer/checks/farine'), { signature: '150 g', by: uid }),
      );
    }
  });

  it('un inconnu, une adresse non confirmée et un visiteur n’ont accès à rien', async () => {
    const visitor = env.unauthenticatedContext().firestore() as unknown as Firestore;
    for (const db of [as(C), as(A, false), visitor]) {
      await assertFails(getDoc(doc(db, 'households/foyer')));
      await assertFails(getDocs(collection(db, 'households/foyer/recipes')));
      await assertFails(setDoc(doc(db, 'households/foyer/recipes/x'), recipeDoc()));
      await assertFails(setDoc(doc(db, 'households/foyer/selection/x'), { servings: 2 }));
    }
  });

  it('refuse les données mal formées et une coche au nom d’un autre', async () => {
    const db = as(A);
    await assertFails(setDoc(doc(db, 'households/foyer/recipes/x'), recipeDoc({ title: '' })));
    await assertFails(setDoc(doc(db, 'households/foyer/selection/x'), { servings: 0 }));
    await assertFails(setDoc(doc(db, 'households/foyer/extras/x'), { name: 'x'.repeat(81) }));
    await assertFails(setDoc(doc(db, 'households/foyer/extras/x'), { name: 'farine', amounts: '200 g' }));
    await assertFails(setDoc(doc(db, 'households/foyer/checks/x'), { signature: '', by: B }));
  });
});

it('un membre garde un article manquant avec ou sans quantité, pas un inconnu', async () => {
  const flour = { name: 'farine', amounts: [{ quantity: 200, unit: 'g' }] };
  await assertSucceeds(setDoc(doc(as(B), 'households/foyer/extras/farine'), flour));
  await assertSucceeds(setDoc(doc(as(B), 'households/foyer/extras/eponges'), { name: 'Éponges' }));
  await assertFails(setDoc(doc(as(C), 'households/foyer/extras/farine'), flour));
});

describe('semaine du foyer', () => {
  const cake = (uid: string) => doc(as(uid), 'households/foyer/week/cake');

  it('un membre garde, place, lit et retire une recette', async () => {
    await assertSucceeds(setDoc(cake(A), { servings: 2 }, { merge: true }));
    await assertSucceeds(setDoc(cake(B), { servings: 2, day: '2026-12-28', meal: 'diner' }));
    await assertSucceeds(setDoc(cake(B), { servings: 2, day: '2026-12-28', meal: 'gouter' }));
    await assertSucceeds(setDoc(cake(A), { servings: 4 }, { merge: true }));
    await assertSucceeds(getDoc(cake(B)));
    await assertSucceeds(setDoc(cake(A), { servings: 4, day: null, meal: null }));
    await assertSucceeds(deleteDoc(cake(B)));
  });

  it('refuse les autres et un repas mal formé', async () => {
    await assertFails(getDoc(cake(C)));
    await assertFails(setDoc(cake(C), { servings: 2 }));
    for (const fields of [
      { servings: 0 },
      { day: '2026-12-28', meal: 'diner' },
      { servings: 2, day: 'lundi', meal: 'diner' },
      { servings: 2, day: '2026-12-28', meal: 'brunch' },
      { servings: 2, day: '2026-12-28', meal: null },
      { servings: 2, day: null, meal: 'diner' },
      { servings: 2, note: 'x' },
    ]) {
      await assertFails(setDoc(cake(A), fields));
    }
  });
});

describe('suivi des changements d’une recette', () => {
  const cake = (uid: string) => doc(as(uid), 'households/foyer/recipes/cake');

  it('refuse une écriture sans la date du serveur', async () => {
    await assertFails(updateDoc(cake(A), { freeNote: 'Moins de sucre' }));
    await assertFails(updateDoc(cake(A), { freeNote: 'Moins de sucre', updatedAt: Timestamp.fromMillis(0) }));
  });

  it('une suppression laisse une marque datée, sans contenu', async () => {
    await assertFails(deleteDoc(cake(A)));
    await assertFails(setDoc(cake(A), { deleted: true }));
    await assertFails(setDoc(cake(A), { deleted: true, title: 'Cake', updatedAt: serverTimestamp() }));
    await assertFails(setDoc(cake(C), { deleted: true, updatedAt: serverTimestamp() }));
    await assertSucceeds(setDoc(cake(A), { deleted: true, updatedAt: serverTimestamp() }));
  });

  it('un foyer peut reprendre la version de la base', async () => {
    await assertSucceeds(setDoc(cake(A), { returned: true, updatedAt: serverTimestamp() }));
    await assertFails(setDoc(cake(A), { returned: true, title: 'Cake', updatedAt: serverTimestamp() }));
    await assertFails(setDoc(cake(C), { returned: true, updatedAt: serverTimestamp() }));
  });

  it('une recette supprimée peut être restaurée', async () => {
    await assertSucceeds(setDoc(cake(A), { deleted: true, updatedAt: serverTimestamp() }));
    await assertSucceeds(setDoc(cake(A), recipeDoc()));
  });
});

describe('carnet du foyer', () => {
  const page = (uid: string) => doc(as(uid), 'households/foyer/notebook/cake');
  const note = (overrides = {}) => ({
    freeNote: 'Moins de sucre',
    updatedAt: serverTimestamp(),
    ...overrides,
  });

  it('les membres y écrivent, un inconnu non', async () => {
    await assertSucceeds(setDoc(page(B), note()));
    await assertSucceeds(getDocs(collection(as(A), 'households/foyer/notebook')));
    await assertFails(setDoc(page(C), note()));
    await assertFails(getDocs(collection(as(C), 'households/foyer/notebook')));
  });

  it('n’accepte que des notes et des cuissons, datées par le serveur', async () => {
    await assertFails(setDoc(page(A), { freeNote: 'x' }));
    await assertFails(setDoc(page(A), note({ title: 'Cake' })));
    await assertFails(setDoc(page(A), note({ freeNote: 'x'.repeat(5001) })));
    await assertFails(setDoc(page(A), note({ cookedOn: 'hier' })));
    await assertSucceeds(setDoc(page(A), { deleted: true, updatedAt: serverTimestamp() }));
  });

  it('une recette s’enregistre sans note', async () => {
    const { freeNote: _freeNote, ...content } = recipeDoc();
    await assertSucceeds(setDoc(doc(as(A), 'households/foyer/recipes/cake'), content));
  });
});

describe('base commune', () => {
  const { freeNote: _freeNote, ...content } = recipeDoc();
  const shared = (uid: string, verified = true) => doc(as(uid, verified), 'baseRecipes/cake');

  beforeEach(() => seed((db) => setDoc(doc(db, 'admins', C), {})));

  it('tout compte confirmé la lit, seul l’administrateur l’écrit', async () => {
    await assertSucceeds(setDoc(shared(C), content));
    await assertSucceeds(getDocs(collection(as(A), 'baseRecipes')));
    await assertFails(getDoc(shared(A, false)));
    await assertFails(setDoc(shared(A), content));
    await assertFails(setDoc(shared(A), { deleted: true, updatedAt: serverTimestamp() }));
    await assertFails(deleteDoc(shared(A)));
    await assertSucceeds(setDoc(shared(C), { deleted: true, updatedAt: serverTimestamp() }));
  });

  it('refuse toute donnée personnelle, même de l’administrateur', async () => {
    for (const key of ['notes', 'healthNotes', 'suggestions', 'freeNote', 'cookedOn', 'history']) {
      await assertFails(setDoc(shared(C), { ...content, [key]: [] }));
    }
  });

  it('personne ne se nomme administrateur', async () => {
    await assertFails(setDoc(doc(as(A), 'admins', A), {}));
    await assertFails(getDoc(doc(as(A), 'admins', C)));
    await assertSucceeds(getDoc(doc(as(A), 'admins', A)));
  });
});

describe('supprimer son compte', () => {
  const alone = () =>
    seed((db) => updateDoc(doc(db, 'households/foyer'), { memberIds: [A], memberNames: { [A]: 'Anne' } }));
  const PARTS = ['recipes', 'notebook', 'selection', 'week', 'extras', 'checks'];

  it('seul membre : il efface le contenu, puis le foyer', async () => {
    await alone();
    for (const part of PARTS) {
      await assertFails(deleteDoc(doc(as(C), `households/foyer/${part}/cake`)));
      await assertSucceeds(deleteDoc(doc(as(A), `households/foyer/${part}/cake`)));
    }
    await assertFails(deleteDoc(doc(as(C), 'households/foyer')));
    await assertFails(deleteDoc(doc(as(A, false), 'households/foyer')));
    await assertSucceeds(deleteDoc(doc(as(A), 'households/foyer')));
  });

  it('à plusieurs, personne n’efface le foyer, ses recettes ou ses notes', async () => {
    for (const uid of [A, B]) {
      await assertFails(deleteDoc(doc(as(uid), 'households/foyer')));
      await assertFails(deleteDoc(doc(as(uid), 'households/foyer/recipes/cake')));
      await assertFails(deleteDoc(doc(as(uid), 'households/foyer/notebook/cake')));
    }
  });

  it('le propriétaire confie le foyer à un membre en partant', async () => {
    const left = { memberIds: [B], memberNames: { [B]: 'Bruno' } };
    const home = (uid: string) => doc(as(uid), 'households/foyer');
    await assertFails(updateDoc(home(A), left));
    await assertFails(updateDoc(home(A), { ...left, ownerId: C }));
    await assertFails(updateDoc(home(A), { ...left, ownerId: B, name: 'x' }));
    await assertFails(updateDoc(home(A), { ownerId: B }));
    await assertFails(updateDoc(home(B), { memberIds: [A], memberNames: { [A]: 'Anne' }, ownerId: B }));
    await assertFails(updateDoc(home(B), { ...left, ownerId: B }));
    await assertSucceeds(updateDoc(home(A), { ...left, ownerId: B }));
  });
});

describe('foyer', () => {
  const fresh = (uid: string, overrides = {}) => ({
    name: 'Nouveau',
    ownerId: uid,
    memberIds: [uid],
    memberNames: { [uid]: 'Moi' },
    createdAt: serverTimestamp(),
    ...overrides,
  });

  it('se crée pour soi seul', async () => {
    await assertSucceeds(setDoc(doc(as(C), 'households/neuf'), fresh(C)));
    await assertFails(setDoc(doc(as(C), 'households/neuf2'), fresh(A)));
    await assertFails(setDoc(doc(as(C), 'households/neuf3'), fresh(C, { memberIds: [C, A] })));
  });

  it('chacun ne liste que les siens', async () => {
    const mine = (uid: string, db: Firestore) =>
      getDocs(query(collection(db, 'households'), where('memberIds', 'array-contains', uid)));
    await assertSucceeds(mine(B, as(B)));
    await assertFails(mine(A, as(B)));
  });

  it('personne ne s’ajoute sans invitation', async () => {
    await assertFails(
      updateDoc(doc(as(C), 'households/foyer'), { memberIds: [A, B, C], [`memberNames.${C}`]: 'Carla' }),
    );
  });

  it('un membre part de lui-même, seul le propriétaire en retire un autre', async () => {
    const onlyAnne = { memberIds: [A], memberNames: { [A]: 'Anne' } };
    await assertFails(
      updateDoc(doc(as(B), 'households/foyer'), { memberIds: [B], memberNames: { [B]: 'Bruno' } }),
    );
    await assertFails(
      updateDoc(doc(as(A), 'households/foyer'), { memberIds: [B], memberNames: { [B]: 'Bruno' } }),
    );
    await assertSucceeds(updateDoc(doc(as(B), 'households/foyer'), onlyAnne));
    await assertFails(getDocs(collection(as(B), 'households/foyer/recipes')));
  });
});

describe('invitation', () => {
  const join = (uid: string) => {
    const db = as(uid);
    const batch = writeBatch(db);
    batch.update(doc(db, 'invitations', TOKEN), { usedBy: uid });
    batch.update(doc(db, 'households/foyer'), {
      memberIds: [A, B, uid],
      [`memberNames.${uid}`]: 'Carla',
      lastInvitation: TOKEN,
    });
    return batch.commit();
  };

  it('un membre en crée une, pas un inconnu', async () => {
    const created = (uid: string) => ({ ...invitationDoc({ invitedBy: uid }), createdAt: serverTimestamp() });
    await assertSucceeds(setDoc(doc(as(B), 'invitations', TOKEN), created(B)));
    await assertFails(setDoc(doc(as(C), 'invitations', `${TOKEN}x`), created(C)));
  });

  it('fait entrer une seule fois', async () => {
    await seed((db) => setDoc(doc(db, 'invitations', TOKEN), invitationDoc()));
    await assertSucceeds(join(C));
    await assertSucceeds(getDocs(collection(as(C), 'households/foyer/recipes')));
    await assertFails(join('david'));
  });

  it('ne vaut plus rien une fois expirée', async () => {
    await seed((db) =>
      setDoc(
        doc(db, 'invitations', TOKEN),
        invitationDoc({ expiresAt: Timestamp.fromMillis(Date.now() - HOUR) }),
      ),
    );
    await assertFails(join(C));
  });

  it('ne se liste pas', async () => {
    await assertFails(getDocs(collection(as(A), 'invitations')));
    await assertFails(deleteDoc(doc(as(C), 'invitations', TOKEN)));
  });
});
