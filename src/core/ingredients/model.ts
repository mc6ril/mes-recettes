export type CatalogueIngredient = { id: string; name: string; aisle: string; aliases?: string[] };

export const PANTRY = 'Placard de base';
export const OTHER_AISLE = 'Autre';

/** Rayons dans l'ordre où l'on traverse le magasin. */
export const AISLES = [
  'Fruits et légumes',
  'Herbes fraîches',
  'Viandes et charcuterie',
  'Poisson',
  'Crèmerie et fromages',
  'Boulangerie',
  'Épicerie salée',
  'Épicerie sucrée',
  'Épices et condiments',
  'Boissons',
  'Ustensile',
  OTHER_AISLE,
  PANTRY,
];
