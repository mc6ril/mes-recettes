/** Quantité et code d'unité ; null pour ce qui se compte à la pièce. */
export type Amount = { quantity: number; unit: string | null };

/** Quantité pour `servings` portions, d'après une fiche écrite pour `base` (1 si elle ne le dit pas). */
export const scale = (quantity: number | null, servings: number, base: number | null): number | null =>
  quantity === null ? null : (quantity * servings) / (base ?? 1);
