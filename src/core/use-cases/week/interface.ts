import type { WeekSlot } from '@/core/domain/week/interface';
import type { Result } from '@/core/shared/errors';

export interface WeekUseCasesInterface {
  keep(recipeId: string, servings: number): Result<void>;
  place(recipeId: string, slot: WeekSlot | null): Result<void>;
  releaseUnplaced(recipeId: string): Result<void>;
  remove(recipeId: string): Result<void>;
  withdraw(recipeId: string): Result<void>;
}
