import type { ExtraItem, ShoppingItem } from '@/core/domain/shopping/model';
import type { Result } from '@/core/shared/errors';

export interface ShoppingUseCasesInterface {
  select(recipeId: string, servings: number | null): Result<void>;
  unselect(recipeId: string): Result<void>;
  addExtra(text: string): Result<void>;
  removeExtra(extraId: string): Result<void>;
  toggle(item: Pick<ShoppingItem, 'key' | 'signature' | 'checked'>, userId: string): Result<void>;
  /** Vide les courses, sauf les articles à garder ; la semaine ne change pas. */
  finish(kept: ExtraItem[]): Result<void>;
}
