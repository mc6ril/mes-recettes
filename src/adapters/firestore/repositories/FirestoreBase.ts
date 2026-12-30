import { collection, doc, type Firestore, getDoc, writeBatch } from 'firebase/firestore';
import { confirmed } from '@/adapters/firestore/documents/confirmed';
import { put, putRemoved, writeInBatches } from '@/adapters/firestore/documents/documents';
import type { BaseRepositoryInterface } from '@/core/base/interface';
import { RecipeParts } from '@/core/carnet/RecipeParts';
import type { Recipe } from '@/core/recettes/model';
import type { Result } from '@/core/shared/errors';

export class FirestoreBase implements BaseRepositoryInterface {
  readonly #open: () => Firestore;

  constructor(open: () => Firestore) {
    this.#open = open;
  }

  async isAdmin(userId: string): Promise<boolean> {
    try {
      return (await getDoc(doc(this.#open(), 'admins', userId))).exists();
    } catch {
      return false;
    }
  }

  publish(recipes: Recipe[], onProgress: (done: number) => void): Promise<Result<void>> {
    return writeInBatches(
      this.#open(),
      recipes,
      (batch, recipe) => {
        const { id, history: _history, ...fields } = new RecipeParts(recipe).content;
        put(batch, this.#shelf(), id, fields);
      },
      onProgress,
    );
  }

  withdraw(recipeId: string): Promise<Result<void>> {
    return confirmed(() => {
      const batch = writeBatch(this.#open());
      putRemoved(batch, this.#shelf(), recipeId);
      return batch.commit();
    });
  }

  #shelf() {
    return collection(this.#open(), 'baseRecipes');
  }
}
