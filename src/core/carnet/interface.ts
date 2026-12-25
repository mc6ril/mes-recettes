import type { Recipe } from '../recettes/model';

export type Notebook = Pick<
  Recipe,
  'notes' | 'healthNotes' | 'suggestions' | 'freeNote' | 'lastCooked' | 'cookedOn'
>;

export type RecipeContent = Omit<Recipe, keyof Notebook>;

export interface RecipePartsInterface {
  readonly content: RecipeContent;
  readonly notebook: Notebook;
}

export interface NotedRecipeInterface {
  readonly recipe: Recipe;
}
