import type { Recipe, RecipeChange, RecipeEdit } from '../recettes/model';

export interface RecipeChangesInterface {
  readonly all: RecipeChange[];
}

export type Signature = Pick<RecipeEdit, 'at' | 'by'>;

export interface RecipeHistoryInterface {
  signed(signature: Signature): Recipe;
}
