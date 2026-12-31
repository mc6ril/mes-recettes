import {
  collection,
  type DocumentData,
  deleteDoc,
  doc,
  type Firestore,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
import { toSyncFailure } from '@/adapters/firestore/documents/firestoreErrors';
import type { FirestoreWriterInterface } from '@/adapters/firestore/sync/interface';
import {
  WEEK_MEALS,
  type WeekRecipe,
  type WeekRepositoryInterface,
  type WeekSlot,
} from '@/core/domain/week/interface';
import type { AppError, Result } from '@/core/shared/errors';

const toSlot = ({ day, meal: stored }: DocumentData): WeekSlot | null => {
  const meal = WEEK_MEALS.find((known) => known === stored);
  return typeof day === 'string' && meal ? { day, meal } : null;
};

export class FirestoreWeek implements WeekRepositoryInterface {
  readonly #open: () => Firestore;
  readonly #writer: FirestoreWriterInterface;

  constructor(open: () => Firestore, writer: FirestoreWriterInterface) {
    this.#open = open;
    this.#writer = writer;
  }

  #item(householdId: string, recipeId: string) {
    return doc(this.#open(), 'households', householdId, 'week', recipeId);
  }

  watch(
    householdId: string,
    onChange: (week: WeekRecipe[]) => void,
    onError: (error: AppError) => void,
  ): () => void {
    return onSnapshot(
      collection(this.#open(), 'households', householdId, 'week'),
      ({ docs }) =>
        onChange(
          docs.map((document) => {
            const data = document.data();
            return { recipeId: document.id, servings: Number(data.servings), slot: toSlot(data) };
          }),
        ),
      (error) => onError(toSyncFailure(error).error),
    );
  }

  keep(householdId: string, recipeId: string, servings: number): Result<void> {
    return this.#writer.send(() => setDoc(this.#item(householdId, recipeId), { servings }, { merge: true }));
  }

  place(householdId: string, { recipeId, servings, slot }: WeekRecipe): Result<void> {
    return this.#writer.send(() =>
      setDoc(this.#item(householdId, recipeId), {
        servings,
        day: slot?.day ?? null,
        meal: slot?.meal ?? null,
      }),
    );
  }

  remove(householdId: string, recipeId: string): Result<void> {
    return this.#writer.send(() => deleteDoc(this.#item(householdId, recipeId)));
  }
}
