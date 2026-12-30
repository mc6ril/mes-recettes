import {
  collection,
  type DocumentSnapshot,
  deleteDoc,
  doc,
  type Firestore,
  getDoc,
  getDocsFromServer,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type WriteBatch,
  writeBatch,
} from 'firebase/firestore';
import { confirmed } from '@/adapters/firestore/documents/confirmed';
import type { StoredDocument } from '@/adapters/firestore/documents/documents';
import { toSyncFailure } from '@/adapters/firestore/documents/firestoreErrors';
import type { SyncMonitor } from '@/adapters/firestore/sync/SyncMonitor';
import type { KitchenLanguage } from '@/core/language/interface';
import { ReceivedRecipes } from '@/core/recipe-storage/ReceivedRecipes';
import { type AppError, ok, type Result } from '@/core/shared/errors';
import type { PublicLink, PublicRecipe, PublicRecipeGatewayInterface } from '@/core/sharing/interface';

const toLink = (document: StoredDocument): PublicLink => ({
  recipeId: document.id,
  token: String(document.get('token')),
});

const toPublicRecipe = (document: DocumentSnapshot, language: KitchenLanguage): PublicRecipe[] => {
  const recipeId = String(document.get('recipeId'));
  return new ReceivedRecipes({ [recipeId]: document.get('content') }, language).recipes.map((recipe) => ({
    token: document.id,
    householdId: String(document.get('householdId')),
    recipe,
  }));
};

export class FirestorePublicRecipes implements PublicRecipeGatewayInterface {
  readonly #open: () => Firestore;
  readonly #monitor: SyncMonitor;
  readonly #language: KitchenLanguage;

  constructor(open: () => Firestore, monitor: SyncMonitor, language: KitchenLanguage) {
    this.#open = open;
    this.#monitor = monitor;
    this.#language = language;
  }

  watchLinks(
    householdId: string,
    onChange: (links: PublicLink[]) => void,
    onError: (error: AppError) => void,
  ) {
    return onSnapshot(
      this.#links(householdId),
      ({ docs }) => onChange(docs.map(toLink)),
      (error) => onError(toSyncFailure(error).error),
    );
  }

  publish({ token, householdId, recipe }: PublicRecipe, { renewed }: { renewed: boolean }) {
    return confirmed(() => {
      const batch = writeBatch(this.#open());
      batch.set(this.#shared(token), {
        householdId,
        recipeId: recipe.id,
        content: JSON.stringify(recipe),
        sharedAt: serverTimestamp(),
      });
      if (!renewed) {
        batch.set(doc(this.#links(householdId), recipe.id), { token });
      }
      return batch.commit();
    });
  }

  withdraw(householdId: string, link: PublicLink): Promise<Result<void>> {
    return confirmed(() => this.#removal(householdId, link).commit());
  }

  drop(householdId: string, link: PublicLink): Result<void> {
    return this.#monitor.track(() => this.#removal(householdId, link).commit());
  }

  async withdrawAll(householdId: string): Promise<Result<void>> {
    try {
      const { docs } = await getDocsFromServer(this.#links(householdId));
      for (const link of docs.map(toLink)) {
        const withdrawn = await this.withdraw(householdId, link);
        if (!withdrawn.ok) {
          return withdrawn;
        }
      }
      return ok(undefined);
    } catch (error) {
      return toSyncFailure(error);
    }
  }

  async read(token: string): Promise<Result<PublicRecipe | null>> {
    try {
      const document = await getDoc(this.#shared(token));
      return ok(toPublicRecipe(document, this.#language)[0] ?? null);
    } catch (error) {
      return toSyncFailure(error);
    }
  }

  async report(token: string): Promise<Result<void>> {
    const sent = await confirmed(() => setDoc(this.#report(token), { at: serverTimestamp() }));
    const alreadyReported = !sent.ok && sent.error.code === 'sync-permission-denied';
    return alreadyReported ? ok(undefined) : sent;
  }

  async reported(): Promise<Result<PublicRecipe[]>> {
    try {
      const { docs } = await getDocsFromServer(collection(this.#open(), 'reports'));
      const shared = await Promise.all(docs.map(({ id }) => getDoc(this.#shared(id))));
      return ok(shared.flatMap((document) => toPublicRecipe(document, this.#language)));
    } catch (error) {
      return toSyncFailure(error);
    }
  }

  dismiss(token: string): Promise<Result<void>> {
    return confirmed(() => deleteDoc(this.#report(token)));
  }

  moderate({ token, householdId, recipe }: PublicRecipe): Promise<Result<void>> {
    return confirmed(() =>
      this.#removal(householdId, { token, recipeId: recipe.id }).delete(this.#report(token)).commit(),
    );
  }

  #removal(householdId: string, { recipeId, token }: PublicLink): WriteBatch {
    return writeBatch(this.#open())
      .delete(this.#shared(token))
      .delete(doc(this.#links(householdId), recipeId));
  }

  #links(householdId: string) {
    return collection(this.#open(), 'households', householdId, 'links');
  }

  #shared(token: string) {
    return doc(this.#open(), 'publicRecipes', token);
  }

  #report(token: string) {
    return doc(this.#open(), 'reports', token);
  }
}
