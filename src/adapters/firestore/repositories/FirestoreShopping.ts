import {
  collection,
  deleteDoc,
  doc,
  type Firestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { toSyncFailure } from '@/adapters/firestore/documents/firestoreErrors';
import type { FirestoreWriterInterface } from '@/adapters/firestore/sync/interface';
import type { ShoppingRepositoryInterface } from '@/core/domain/shopping/interface';
import type { ExtraItem, SelectedRecipe, ShoppingCheck, ShoppingData } from '@/core/domain/shopping/model';
import type { AppError, Result } from '@/core/shared/errors';
import type { Amount } from '@/core/shared/quantity';

/** Les ajouts sans quantité n'ont pas ce champ. */
const readAmounts = (value: unknown): Amount[] =>
  Array.isArray(value)
    ? value.flatMap(({ quantity, unit }) =>
        typeof quantity === 'number' ? [{ quantity, unit: typeof unit === 'string' ? unit : null }] : [],
      )
    : [];

const extraFields = ({ name, amounts }: ExtraItem) => ({
  name,
  ...(amounts.length > 0 && { amounts }),
  at: serverTimestamp(),
});

type Part = 'selection' | 'extras' | 'checks';

/** Courses : un document par recette choisie, par ajout et par coche, dans households/{id}. */
export class FirestoreShopping implements ShoppingRepositoryInterface {
  readonly #open: () => Firestore;
  readonly #writer: FirestoreWriterInterface;

  constructor(open: () => Firestore, writer: FirestoreWriterInterface) {
    this.#open = open;
    this.#writer = writer;
  }

  #item(householdId: string, part: Part, id: string) {
    return doc(this.#open(), 'households', householdId, part, id);
  }

  /** Annonce les courses une fois les trois collections lues, puis à chaque changement de l'une d'elles. */
  watch(householdId: string, onChange: (data: ShoppingData) => void, onError: (error: AppError) => void) {
    const data: Partial<ShoppingData> = {};
    const receive = (part: Partial<ShoppingData>) => {
      Object.assign(data, part);
      const { selection, extras, checks } = data;
      if (selection && extras && checks) {
        onChange({ selection, extras, checks });
      }
    };
    const watchPart = <T>(
      part: Part,
      read: (id: string, fields: Record<string, unknown>) => T,
      done: (items: T[]) => void,
    ) =>
      onSnapshot(
        // Une écriture locale n'a pas encore d'heure serveur : Firestore l'estime et la range à la fin.
        query(collection(this.#open(), 'households', householdId, part), orderBy('at')),
        (snapshot) => done(snapshot.docs.map((document) => read(document.id, document.data()))),
        (error) => onError(toSyncFailure(error).error),
      );
    const stops = [
      watchPart<SelectedRecipe>(
        'selection',
        (recipeId, { servings }) => ({ recipeId, servings: Number(servings) }),
        (selection) => receive({ selection }),
      ),
      watchPart<ExtraItem>(
        'extras',
        (id, { name, amounts }) => ({ id, name: String(name), amounts: readAmounts(amounts) }),
        (extras) => receive({ extras }),
      ),
      watchPart<ShoppingCheck>(
        'checks',
        (key, { signature, by }) => ({ key, signature: String(signature), by: String(by) }),
        (checks) => receive({ checks }),
      ),
    ];
    return () => stops.forEach((stop) => stop());
  }

  select(householdId: string, { recipeId, servings }: SelectedRecipe): Result<void> {
    return this.#writer.send(() =>
      setDoc(this.#item(householdId, 'selection', recipeId), { servings, at: serverTimestamp() }),
    );
  }

  unselect(householdId: string, recipeId: string): Result<void> {
    return this.#writer.send(() => deleteDoc(this.#item(householdId, 'selection', recipeId)));
  }

  addExtra(householdId: string, extra: ExtraItem): Result<void> {
    return this.#writer.send(() => setDoc(this.#item(householdId, 'extras', extra.id), extraFields(extra)));
  }

  removeExtra(householdId: string, extraId: string): Result<void> {
    return this.#writer.send(() => deleteDoc(this.#item(householdId, 'extras', extraId)));
  }

  check(householdId: string, { key, signature, by }: ShoppingCheck): Result<void> {
    return this.#writer.send(() =>
      setDoc(this.#item(householdId, 'checks', key), { signature, by, at: serverTimestamp() }),
    );
  }

  uncheck(householdId: string, key: string): Result<void> {
    return this.#writer.send(() => deleteDoc(this.#item(householdId, 'checks', key)));
  }

  clear(householdId: string, { selection, extras, checks }: ShoppingData, kept: ExtraItem[]): Result<void> {
    return this.#writer.send(() => {
      const batch = writeBatch(this.#open());
      selection.forEach(({ recipeId }) => batch.delete(this.#item(householdId, 'selection', recipeId)));
      extras.forEach(({ id }) => batch.delete(this.#item(householdId, 'extras', id)));
      checks.forEach(({ key }) => batch.delete(this.#item(householdId, 'checks', key)));
      // Après les suppressions : un article gardé peut reprendre l'identifiant d'un ajout effacé.
      kept.forEach((extra) => batch.set(this.#item(householdId, 'extras', extra.id), extraFields(extra)));
      return batch.commit();
    });
  }
}
