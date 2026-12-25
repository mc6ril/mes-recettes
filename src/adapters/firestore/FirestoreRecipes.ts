import {
  arrayUnion,
  collection,
  type DocumentData,
  deleteField,
  doc,
  type Firestore,
  type QueryDocumentSnapshot,
  serverTimestamp,
  setDoc,
  type WriteBatch,
  writeBatch,
} from 'firebase/firestore';
import type { Notebook } from '@/core/carnet/interface';
import { NotedRecipe } from '@/core/carnet/NotedRecipe';
import { RecipeParts } from '@/core/carnet/RecipeParts';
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

type Shelf = 'recipes' | 'notebook';

type StoredDocument = QueryDocumentSnapshot<DocumentData>;

const isKept = (document: StoredDocument): boolean => document.get('deleted') !== true;

const fieldsOf = (document: StoredDocument): DocumentData => {
  const { updatedAt: _updatedAt, ...fields } = document.data();
  return fields;
};

const toRecipe = (document: StoredDocument): Recipe =>
  new RecipeUpgrade({ ...fieldsOf(document), id: document.id } as StoredRecipe).recipe;

/** Un document par recette dans households/{id}/recipes, et ce que le foyer en note dans notebook. */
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

  #shelf(householdId: string, shelf: Shelf) {
    return collection(this.#open(), 'households', householdId, shelf);
  }

  watch(householdId: string, onChange: (recipes: Recipe[]) => void, onError: (error: AppError) => void) {
    let recipes: Recipe[] | null = null;
    let notebooks: Map<string, Partial<Notebook>> | null = null;
    const announce = () => {
      if (recipes && notebooks) {
        const noted = notebooks;
        onChange(recipes.map((recipe) => new NotedRecipe(recipe, noted.get(recipe.id) ?? {}).recipe));
      }
    };
    const follow = (shelf: Shelf, receive: (documents: StoredDocument[]) => void) =>
      new ChangeFeed(
        this.#shelf(householdId, shelf),
        this.#marks,
        this.#now,
        (documents) => {
          receive(documents.filter(isKept));
          announce();
        },
        onError,
      );
    const feeds = [
      follow('recipes', (documents) => {
        recipes = documents.map(toRecipe);
      }),
      follow('notebook', (documents) => {
        notebooks = new Map(documents.map((document) => [document.id, fieldsOf(document)]));
      }),
    ];
    feeds.forEach((feed) => feed.start());
    return () => feeds.forEach((feed) => feed.stop());
  }

  save(householdId: string, recipe: Recipe): Result<void> {
    return this.#write((batch) => this.#put(batch, householdId, recipe));
  }

  remove(householdId: string, recipeId: string): Result<void> {
    return this.#write((batch) => {
      const removed = { deleted: true, updatedAt: serverTimestamp() };
      batch.set(doc(this.#shelf(householdId, 'recipes'), recipeId), removed);
      batch.set(doc(this.#shelf(householdId, 'notebook'), recipeId), removed);
    });
  }

  setFreeNote(householdId: string, recipeId: string, text: string): Result<void> {
    return this.#note(householdId, recipeId, { freeNote: text });
  }

  addCooked(householdId: string, recipeId: string, day: string): Result<void> {
    return this.#note(householdId, recipeId, { lastCooked: day, cookedOn: arrayUnion(day) });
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
        part.forEach((recipe) => this.#put(batch, householdId, recipe));
        return batch.commit();
      });
      if (!saved.ok) {
        return saved;
      }
      onProgress(start + part.length);
    }
    return ok(undefined);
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
    batch.set(doc(this.#shelf(householdId, 'recipes'), id), { ...fields, updatedAt: serverTimestamp() });
    batch.set(doc(this.#shelf(householdId, 'notebook'), id), { ...notebook, updatedAt: serverTimestamp() });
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
