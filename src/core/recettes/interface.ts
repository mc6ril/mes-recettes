import type { AppError, Result } from '../shared/errors';
import type { Recipe } from './model';

/** Recettes d'un foyer. Les écritures sont prises en compte aussitôt et envoyées en arrière-plan. */
export interface RecipeRepositoryInterface {
  watch(
    householdId: string,
    onChange: (recipes: Recipe[]) => void,
    onError: (error: AppError) => void,
  ): () => void;
  save(householdId: string, recipe: Recipe): Result<void>;
  remove(householdId: string, recipeId: string): Result<void>;
  setFreeNote(householdId: string, recipeId: string, text: string): Result<void>;
  addCooked(householdId: string, recipeId: string, day: string): Result<void>;
  /** Import : attend la confirmation du serveur, lot par lot. */
  saveAll(householdId: string, recipes: Recipe[], onProgress: (done: number) => void): Promise<Result<void>>;
}
