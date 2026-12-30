import {
  type CollectionReference,
  type DocumentData,
  doc,
  type Firestore,
  type QueryDocumentSnapshot,
  serverTimestamp,
  type WriteBatch,
  writeBatch,
} from 'firebase/firestore';
import type { KitchenLanguage } from '@/core/language/interface';
import type { Recipe } from '@/core/recipe/model';
import type { StoredRecipe } from '@/core/recipe-storage/interface';
import { RecipeUpgrade } from '@/core/recipe-storage/RecipeUpgrade';
import { ok, type Result } from '@/core/shared/errors';
import { confirmed } from './confirmed';

const BATCH_SIZE = 100;

export type StoredDocument = QueryDocumentSnapshot<DocumentData>;

export const isKept = (document: StoredDocument): boolean => document.get('deleted') !== true;

export const isReturned = (document: StoredDocument): boolean => document.get('returned') === true;

export const fieldsOf = (document: StoredDocument): DocumentData => {
  const { updatedAt: _updatedAt, ...fields } = document.data();
  return fields;
};

export const toRecipe = (document: StoredDocument, language: KitchenLanguage): Recipe =>
  new RecipeUpgrade({ ...fieldsOf(document), id: document.id } as StoredRecipe, language).recipe;

export const put = (batch: WriteBatch, shelf: CollectionReference, id: string, fields: DocumentData) =>
  batch.set(doc(shelf, id), { ...fields, updatedAt: serverTimestamp() });

export const putRemoved = (batch: WriteBatch, shelf: CollectionReference, id: string) =>
  put(batch, shelf, id, { deleted: true });

export const putReturned = (batch: WriteBatch, shelf: CollectionReference, id: string) =>
  put(batch, shelf, id, { returned: true });

export const writeInBatches = async (
  db: Firestore,
  recipes: Recipe[],
  write: (batch: WriteBatch, recipe: Recipe) => void,
  onProgress: (done: number) => void,
): Promise<Result<void>> => {
  for (let start = 0; start < recipes.length; start += BATCH_SIZE) {
    const part = recipes.slice(start, start + BATCH_SIZE);
    const saved = await confirmed(() => {
      const batch = writeBatch(db);
      part.forEach((recipe) => write(batch, recipe));
      return batch.commit();
    });
    if (!saved.ok) {
      return saved;
    }
    onProgress(start + part.length);
  }
  return ok(undefined);
};
