import type { KitchenState } from './KitchenStore';

/** Lecture seule du magasin, pour les cas d'usage. */
export interface KitchenReaderInterface {
  getSnapshot(): KitchenState;
}

export interface ObservableKitchenInterface extends KitchenReaderInterface {
  subscribe(listener: () => void): () => void;
}
