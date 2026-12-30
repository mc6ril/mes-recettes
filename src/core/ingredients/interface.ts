import type { AisleId, CatalogueIngredient, Ingredient, NamedIngredient, Quantity } from './model';

export interface IngredientCatalogueInterface {
  /** Tous les ingrédients, par ordre alphabétique. */
  readonly all: CatalogueIngredient[];
  /** Ingrédient qui porte ce nom, à l'accent et au pluriel près. */
  find(name: string): CatalogueIngredient | null;
  named(id: string): CatalogueIngredient | null;
  aisleOf(id: string): AisleId;
  /** D'abord ce qui commence par le texte, puis ce qui le contient. */
  search(text: string, limit: number): CatalogueIngredient[];
}

/** Façon d'écrire une ligne d'ingrédient. */
export type IngredientWriting = {
  /** Écritures acceptées de chaque code d'unité, la plus longue d'abord. */
  units: [RegExp, string][];
  /** Mot entre les deux bornes d'une fourchette. */
  range: string;
  decimalMark: string;
  /** « un », « une » : vaut 1 en début de ligne. */
  one: RegExp;
  /** Mots entre la quantité et le nom. */
  link: RegExp;
};

/** Passage d'une ligne écrite à un ingrédient, et retour sans perte. */
export interface IngredientReaderInterface {
  /** null pour une ligne vide. */
  read(text: string): Ingredient | null;
  write(ingredient: Ingredient): string;
  /** null si le texte n'est pas seulement un nombre ou une fourchette. */
  readQuantity(text: string): Quantity | null;
  writeQuantity(quantity: Quantity): string;
  /** Nom et note, sans y chercher de quantité ; null pour un texte vide. */
  readName(text: string): NamedIngredient | null;
}
