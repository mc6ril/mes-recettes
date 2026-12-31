import type { Result } from '@/core/shared/errors';
import type { RecipeForm } from '@/core/use-cases/recipe/form/model';

export type SavedRecipe = { id: string; unshared: boolean };

export interface RecipeUseCasesInterface {
  save(form: RecipeForm, recipeId: string | null): Result<SavedRecipe>;
  remove(recipeId: string): Result<void>;
  show(recipeId: string): Result<void>;
  revert(recipeId: string): Result<void>;
  adoptBase(): Promise<Result<number>>;
  setFreeNote(recipeId: string, text: string): Result<void>;
  markCooked(recipeId: string): Result<void>;
}
