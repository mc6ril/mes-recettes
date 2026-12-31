import type { Recipe } from '@/core/domain/recipe/model';
import type { Result } from '@/core/shared/errors';

export interface BaseMatchInterface {
  matches(recipe: Recipe): boolean;
}

export interface BaseAdoptionInterface {
  readonly recipes: Recipe[];
}

export interface BaseCandidatesInterface {
  readonly recipes: Recipe[];
}

export interface BasePublicationInterface {
  readonly recipe: Recipe;
}

export interface BaseRepositoryInterface {
  isAdmin(userId: string): Promise<boolean>;
  publish(recipes: Recipe[], onProgress: (done: number) => void): Promise<Result<void>>;
  withdraw(recipeId: string): Promise<Result<void>>;
}
