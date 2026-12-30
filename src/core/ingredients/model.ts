/** Rayons dans l'ordre où l'on traverse le magasin. */
export const AISLES = [
  'produce',
  'herbs',
  'meat',
  'fish',
  'dairy',
  'bakery',
  'savoury',
  'sweet',
  'spices',
  'drinks',
  'utensils',
  'other',
  'pantry',
] as const;

export type AisleId = (typeof AISLES)[number];

export const PANTRY: AisleId = 'pantry';

export const OTHER_AISLE: AisleId = 'other';

export type CatalogueIngredient = { id: string; name: string; aisle: AisleId };

/** Nom affiché et autres appellations reconnues, par identifiant d'ingrédient. */
export type IngredientNames = Partial<Record<string, { name: string; aliases?: string[] }>>;

export type NamedIngredient = { ingredientId: string; name: string; note: string | null };

/** `quantityMax` : haut d'une fourchette, « 2 à 3 ». */
export type Quantity = { quantity: number | null; quantityMax: number | null };

export type Ingredient = NamedIngredient & Quantity & { unit: string | null };
