import {
  arrayUnion,
  type CollectionReference,
  collection,
  type DocumentData,
  deleteField,
  doc,
  type Firestore,
  serverTimestamp,
  setDoc,
  type WriteBatch,
  writeBatch,
} from 'firebase/firestore';
import {
  fieldsOf,
  isKept,
  isReturned,
  put,
  putRemoved,
  putReturned,
  type StoredDocument,
  toRecipe,
  writeInBatches,
} from '@/adapters/firestore/documents/documents';
import { ChangeFeed } from '@/adapters/firestore/sync/ChangeFeed';
import type { SyncMonitor } from '@/adapters/firestore/sync/SyncMonitor';
import type { SyncMarksInterface } from '@/adapters/firestore/sync/type';
import type { RecipeSources } from '@/core/base/interface';
import { RecipeParts } from '@/core/carnet/RecipeParts';
import type { KitchenLanguage } from '@/core/langue/interface';
import type { RecipeRepositoryInterface } from '@/core/recettes/interface';
import type { Recipe } from '@/core/recettes/model';
import type { AppError, Result } from '@/core/shared/errors';

type Shelf = 'recipes' | 'notebook';

/**
 * Recettes vues par un foyer : la base commune (baseRecipes), les siennes (households/{id}/recipes) et ce
 * qu'il en note (households/{id}/notebook), un document par recette.
 */
export class FirestoreRecipes implements RecipeRepositoryInterface {
  readonly #open: () => Firestore;
  readonly #monitor: SyncMonitor;
  readonly #marks: SyncMarksInterface;
  readonly #now: () => Date;
  readonly #language: KitchenLanguage;

  constructor(
    open: () => Firestore,
    monitor: SyncMonitor,
    marks: SyncMarksInterface,
    now: () => Date,
    language: KitchenLanguage,
  ) {
    this.#open = open;
    this.#monitor = monitor;
    this.#marks = marks;
    this.#now = now;
    this.#language = language;
  }

  #shelf(householdId: string, shelf: Shelf) {
    return collection(this.#open(), 'households', householdId, shelf);
  }

  watch(householdId: string, onChange: (sources: RecipeSources) => void, onError: (error: AppError) => void) {
    const sources: Partial<RecipeSources> = {};
    const receive = (part: Partial<RecipeSources>) => {
      Object.assign(sources, part);
      const { base, own, removedIds, notebooks } = sources;
      if (base && own && removedIds && notebooks) {
        onChange({ base, own, removedIds, notebooks });
      }
    };
    const follow = (
      shelf: CollectionReference,
      read: (documents: StoredDocument[]) => Partial<RecipeSources>,
    ) => new ChangeFeed(shelf, this.#marks, this.#now, (documents) => receive(read(documents)), onError);
    const feeds = [
      follow(collection(this.#open(), 'baseRecipes'), (documents) => ({
        base: documents.filter(isKept).map((document) => toRecipe(document, this.#language)),
      })),
      follow(this.#shelf(householdId, 'recipes'), (documents) => ({
        own: documents
          .filter((document) => isKept(document) && !isReturned(document))
          .map((document) => toRecipe(document, this.#language)),
        removedIds: documents.filter((document) => !isKept(document)).map(({ id }) => id),
      })),
      follow(this.#shelf(householdId, 'notebook'), (documents) => ({
        notebooks: new Map(documents.filter(isKept).map((document) => [document.id, fieldsOf(document)])),
      })),
    ];
    feeds.forEach((feed) => feed.start());
    return () => feeds.forEach((feed) => feed.stop());
  }

  save(householdId: string, recipe: Recipe): Result<void> {
    return this.#write((batch) => this.#put(batch, householdId, recipe));
  }

  remove(householdId: string, recipeId: string): Result<void> {
    return this.#write((batch) => {
      putRemoved(batch, this.#shelf(householdId, 'recipes'), recipeId);
      putRemoved(batch, this.#shelf(householdId, 'notebook'), recipeId);
    });
  }

  hide(householdId: string, recipeId: string): Result<void> {
    return this.#write((batch) => putRemoved(batch, this.#shelf(householdId, 'recipes'), recipeId));
  }

  show(householdId: string, recipeId: string): Result<void> {
    return this.#write((batch) => putReturned(batch, this.#shelf(householdId, 'recipes'), recipeId));
  }

  restore(householdId: string, recipe: Recipe): Result<void> {
    return this.#write((batch) => this.#putBack(batch, householdId, recipe));
  }

  restoreAll(
    householdId: string,
    recipes: Recipe[],
    onProgress: (done: number) => void,
  ): Promise<Result<void>> {
    return writeInBatches(
      this.#open(),
      recipes,
      (batch, recipe) => this.#putBack(batch, householdId, recipe),
      onProgress,
    );
  }

  setFreeNote(householdId: string, recipeId: string, text: string): Result<void> {
    return this.#note(householdId, recipeId, { freeNote: text });
  }

  addCooked(householdId: string, recipeId: string, day: string): Result<void> {
    return this.#note(householdId, recipeId, { lastCooked: day, cookedOn: arrayUnion(day) });
  }

  saveAll(householdId: string, recipes: Recipe[], onProgress: (done: number) => void): Promise<Result<void>> {
    return writeInBatches(
      this.#open(),
      recipes,
      (batch, recipe) => this.#put(batch, householdId, recipe),
      onProgress,
    );
  }

  #write(fill: (batch: WriteBatch) => void): Result<void> {
    return this.#monitor.track(() => {
      const batch = writeBatch(this.#open());
      fill(batch);
      return batch.commit();
    });
  }

  #put(batch: WriteBatch, householdId: string, recipe: Recipe) {
    const { content, notebook } = new RecipeParts(recipe);
    const { id, ...fields } = content;
    put(batch, this.#shelf(householdId, 'recipes'), id, fields);
    put(batch, this.#shelf(householdId, 'notebook'), id, notebook);
  }

  #putBack(batch: WriteBatch, householdId: string, recipe: Recipe) {
    putReturned(batch, this.#shelf(householdId, 'recipes'), recipe.id);
    put(batch, this.#shelf(householdId, 'notebook'), recipe.id, new RecipeParts(recipe).notebook);
  }

  #note(householdId: string, recipeId: string, fields: DocumentData): Result<void> {
    return this.#monitor.track(() =>
      setDoc(
        doc(this.#shelf(householdId, 'notebook'), recipeId),
        { ...fields, deleted: deleteField(), updatedAt: serverTimestamp() },
        { merge: true },
      ),
    );
  }
}
