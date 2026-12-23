/** Recette choisie pour les prochaines courses, avec ses portions. */
export type SelectedRecipe = { recipeId: string; servings: number };

/** Article ajouté à la main. */
export type ExtraItem = { id: string; name: string };

/** Coche d'un article, valable pour la quantité affichée au moment où on l'a coché. */
export type ShoppingCheck = { key: string; signature: string; by: string };

export type ShoppingData = { selection: SelectedRecipe[]; extras: ExtraItem[]; checks: ShoppingCheck[] };

export type ShoppingSource = { recipeId: string; title: string; label: string };

export type ShoppingItem = {
  key: string;
  name: string;
  /** Quantité à acheter, vide si elle est libre. */
  label: string;
  sources: ShoppingSource[];
  checked: boolean;
  checkedBy: string | null;
  extraId: string | null;
};

export type ShoppingAisle = { name: string; items: ShoppingItem[] };

export type ShoppingList = {
  aisles: ShoppingAisle[];
  /** Basiques à vérifier chez soi, hors avancement. */
  pantry: ShoppingItem[];
  total: number;
  done: number;
};
