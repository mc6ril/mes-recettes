import {
  arrayUnion,
  collection,
  type DocumentData,
  doc,
  type Firestore,
  type QueryDocumentSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import type { RecipeRepositoryInterface } from '@/core/recettes/interface';
import type { Recipe } from '@/core/recettes/model';
import { type AppError, ok, type Result } from '@/core/shared/errors';
import type { StoredRecipe } from '@/core/variantes/interface';
import { RecipeUpgrade } from '@/core/variantes/RecipeUpgrade';
import { ChangeFeed } from './ChangeFeed';
import { confirmed } from './confirmed';
import type { SyncMonitor } from './SyncMonitor';
import type { SyncMarksInterface } from './type';

const BATCH_SIZE = 100;

const toDocument = ({ id: _id, ...recipe }: Recipe): DocumentData => ({
  ...recipe,
  updatedAt: serverTimestamp(),
});

const toRecipe = (document: QueryDocumentSnapshot<DocumentData>): Recipe => {
  const { updatedAt: _updatedAt, ...stored } = document.data();
  return new RecipeUpgrade({ ...stored, id: document.id } as StoredRecipe).recipe;
};

/** Recettes : un document par recette dans households/{id}/recipes. */
export class FirestoreRecipes implements RecipeRepositoryInterface {
  readonly #open: () => Firestore;
  readonly #monitor: SyncMonitor;
  readonly #marks: SyncMarksInterface;
  readonly #now: () => Date;

  constructor(open: () => Firestore, monitor: SyncMonitor, marks: SyncMarksInterface, now: () => Date) {
    this.#open = open;
    this.#monitor = monitor;
    this.#marks = marks;
    this.#now = now;
  }

  #recipes(householdId: string) {
    return collection(this.#open(), 'households', householdId, 'recipes');
  }

  #recipe(householdId: string, recipeId: string) {
    return doc(this.#open(), 'households', householdId, 'recipes', recipeId);
  }

  watch(householdId: string, onChange: (recipes: Recipe[]) => void, onError: (error: AppError) => void) {
    const feed = new ChangeFeed(
      this.#recipes(householdId),
      this.#marks,
      this.#now,
      (documents) => onChange(documents.map(toRecipe)),
      onError,
    );
    feed.start();
    return () => feed.stop();
  }

  save(householdId: string, recipe: Recipe): Result<void> {
    return this.#monitor.track(() => setDoc(this.#recipe(householdId, recipe.id), toDocument(recipe)));
  }

  remove(householdId: string, recipeId: string): Result<void> {
    return this.#monitor.track(() =>
      setDoc(this.#recipe(householdId, recipeId), { deleted: true, updatedAt: serverTimestamp() }),
    );
  }

  setFreeNote(householdId: string, recipeId: string, text: string): Result<void> {
    return this.#monitor.track(() =>
      updateDoc(this.#recipe(householdId, recipeId), { freeNote: text, updatedAt: serverTimestamp() }),
    );
  }

  addCooked(householdId: string, recipeId: string, day: string): Result<void> {
    return this.#monitor.track(() =>
      updateDoc(this.#recipe(householdId, recipeId), {
        lastCooked: day,
        cookedOn: arrayUnion(day),
        updatedAt: serverTimestamp(),
      }),
    );
  }

  async saveAll(
    householdId: string,
    recipes: Recipe[],
    onProgress: (done: number) => void,
  ): Promise<Result<void>> {
    for (let start = 0; start < recipes.length; start += BATCH_SIZE) {
      const part = recipes.slice(start, start + BATCH_SIZE);
      const saved = await confirmed(() => {
        const batch = writeBatch(this.#open());
        part.forEach((recipe) => batch.set(this.#recipe(householdId, recipe.id), toDocument(recipe)));
        return batch.commit();
      });
      if (!saved.ok) {
        return saved;
      }
      onProgress(start + part.length);
    }
    return ok(undefined);
  }
}
