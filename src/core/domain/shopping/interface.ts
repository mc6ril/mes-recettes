import type { AppError, Result } from '@/core/shared/errors';
import type { ExtraItem, SelectedRecipe, ShoppingCheck, ShoppingData } from './model';

/** Courses en cours d'un foyer. Un document par choix, ajout et coche : deux personnes ne s'écrasent pas. */
export interface ShoppingRepositoryInterface {
  watch(
    householdId: string,
    onChange: (data: ShoppingData) => void,
    onError: (error: AppError) => void,
  ): () => void;
  select(householdId: string, selected: SelectedRecipe): Result<void>;
  unselect(householdId: string, recipeId: string): Result<void>;
  addExtra(householdId: string, extra: ExtraItem): Result<void>;
  removeExtra(householdId: string, extraId: string): Result<void>;
  check(householdId: string, check: ShoppingCheck): Result<void>;
  uncheck(householdId: string, key: string): Result<void>;
  /** Vide les choix, les ajouts et les coches donnés, sauf les articles à garder, en une seule écriture. */
  clear(householdId: string, data: ShoppingData, kept: ExtraItem[]): Result<void>;
}
