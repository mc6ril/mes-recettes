import type { Recipe, RecipeChange, RecipeEdit } from '@/core/domain/recipe/model';

export interface RecipeChangesInterface {
  readonly all: RecipeChange[];
}

export type Signature = Pick<RecipeEdit, 'at' | 'by'>;

export interface RecipeHistoryInterface {
  signed(signature: Signature): Recipe;
}
