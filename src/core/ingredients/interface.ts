import type { AisleId, CatalogueIngredient } from './model';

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
