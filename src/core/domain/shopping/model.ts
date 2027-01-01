import type { AisleId } from '@/core/domain/ingredients/model';
import type { Amount } from '@/core/shared/quantity';

/** Recette choisie pour les prochaines courses, avec ses portions. */
export type SelectedRecipe = { recipeId: string; servings: number };

/** Article ajouté à la main, ou gardé d'anciennes courses avec ses quantités à acheter. */
export type ExtraItem = { id: string; name: string; amounts: Amount[] };

/**
 * Coche d'un article, valable pour la quantité à acheter au moment où on l'a coché.
 * `signature` : cette quantité en codes (« 2 cs »), la même dans toutes les langues,
 * suivie d'un « extra » par ajout à la main joint à une recette.
 */
export type ShoppingCheck = { key: string; signature: string; by: string };

export type ShoppingData = { selection: SelectedRecipe[]; extras: ExtraItem[]; checks: ShoppingCheck[] };

export type ShoppingSource = { recipeId: string; title: string; amount: Amount | null };

export type ShoppingItem = {
  key: string;
  name: string;
  /** Quantités à acheter, une par unité ; aucune si elle est libre. */
  amounts: Amount[];
  signature: string;
  sources: ShoppingSource[];
  checked: boolean;
  checkedBy: string | null;
  /** Ajouts à la main réunis sur cette ligne. */
  extras: ExtraItem[];
};

export type ShoppingAisle = { id: AisleId; items: ShoppingItem[] };

export type ShoppingList = {
  aisles: ShoppingAisle[];
  /** Basiques à vérifier chez soi, hors avancement. */
  pantry: ShoppingItem[];
  total: number;
  done: number;
};
