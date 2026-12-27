import type { Recipe } from '../recettes/model';
import type { AppError, Result } from '../shared/errors';

export const WEEK_MEALS = ['dejeuner', 'gouter', 'diner'] as const;

export type WeekMeal = (typeof WEEK_MEALS)[number];

export type WeekShown = 'current' | 'next';

export type WeekSlot = { day: string; meal: WeekMeal };

export type WeekRecipe = { recipeId: string; servings: number; slot: WeekSlot | null };

export type PlannedRecipe = { recipe: Recipe; servings: number; slot: WeekSlot | null };

export type WeekDay = {
  day: string;
  past: boolean;
  meals: { meal: WeekMeal; planned: PlannedRecipe[] }[];
};

export interface WeekPlanInterface {
  readonly days: WeekDay[];
  readonly unplaced: PlannedRecipe[];
  readonly empty: boolean;
}

export interface WeekRepositoryInterface {
  watch(
    householdId: string,
    onChange: (week: WeekRecipe[]) => void,
    onError: (error: AppError) => void,
  ): () => void;
  keep(householdId: string, recipeId: string, servings: number): Result<void>;
  place(householdId: string, planned: WeekRecipe): Result<void>;
  remove(householdId: string, recipeId: string): Result<void>;
}

export interface WeekUseCasesInterface {
  keep(recipeId: string, servings: number): Result<void>;
  place(recipeId: string, slot: WeekSlot | null): Result<void>;
  releaseUnplaced(recipeId: string): Result<void>;
  remove(recipeId: string): Result<void>;
  withdraw(recipeId: string): Result<void>;
}
