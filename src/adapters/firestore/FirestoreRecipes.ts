import {
  arrayUnion,
  collection,
  type DocumentData,
  deleteDoc,
  doc,
  type Firestore,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import type { RecipeRepositoryInterface } from '@/core/recettes/interface';
import type { Recipe } from '@/core/recettes/model';
import { type AppError, ok, type Result } from '@/core/shared/errors';
import type { StoredRecipe } from '@/core/variantes/interface';
import { RecipeUpgrade } from '@/core/variantes/RecipeUpgrade';
import { confirmed } from './confirmed';
import type { SyncMonitor } from './SyncMonitor';
import { watchQuery } from './watchQuery';

const BATCH_SIZE = 100;

const toDocument = ({ id: _id, ...recipe }: Recipe): DocumentData => recipe;

/** Recettes : un document par recette dans households/{id}/recipes. */
export class FirestoreRecipes implements RecipeRepositoryInterface {
  readonly #open: () => Firestore;
  readonly #monitor: SyncMonitor;

  constructor(open: () => Firestore, monitor: SyncMonitor) {
    this.#open = open;
    this.#monitor = monitor;
  }

  #recipes(householdId: string) {
    return collection(this.#open(), 'households', householdId, 'recipes');
  }

  #recipe(householdId: string, recipeId: string) {
    return doc(this.#open(), 'households', householdId, 'recipes', recipeId);
  }

  watch(householdId: string, onChange: (recipes: Recipe[]) => void, onError: (error: AppError) => void) {
    return watchQuery(
      this.#recipes(householdId),
      (document) => new RecipeUpgrade({ ...document.data(), id: document.id } as StoredRecipe).recipe,
      onChange,
      onError,
    );
  }

  save(householdId: string, recipe: Recipe): Result<void> {
    return this.#monitor.track(() => setDoc(this.#recipe(householdId, recipe.id), toDocument(recipe)));
  }

  remove(householdId: string, recipeId: string): Result<void> {
    return this.#monitor.track(() => deleteDoc(this.#recipe(householdId, recipeId)));
  }

  setFreeNote(householdId: string, recipeId: string, text: string): Result<void> {
    return this.#monitor.track(() => updateDoc(this.#recipe(householdId, recipeId), { freeNote: text }));
  }

  addCooked(householdId: string, recipeId: string, day: string): Result<void> {
    return this.#monitor.track(() =>
      updateDoc(this.#recipe(householdId, recipeId), { lastCooked: day, cookedOn: arrayUnion(day) }),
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
