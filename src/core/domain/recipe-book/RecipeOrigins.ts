import type { Recipe } from '@/core/domain/recipe/model';
import type { RecipeCollection } from './interface';
import { ALL_FRIENDS, type FriendRecipe, type RecipeOriginsInterface, type Removal } from './interface';

export class RecipeOrigins implements RecipeOriginsInterface {
  readonly #recipes: Recipe[];
  readonly #base: Map<string, Recipe>;
  readonly #own: Map<string, Recipe>;
  readonly #friends: Map<string, FriendRecipe>;

  constructor({
    recipes,
    base,
    ownIds,
    friendRecipes,
  }: Pick<RecipeCollection, 'recipes' | 'base' | 'ownIds' | 'friendRecipes'>) {
    const own = new Set(ownIds);
    this.#recipes = recipes;
    this.#base = new Map(base.map((recipe) => [recipe.id, recipe]));
    this.#own = new Map(recipes.filter(({ id }) => own.has(id)).map((recipe) => [recipe.id, recipe]));
    this.#friends = new Map(friendRecipes.map((shared) => [shared.recipe.id, shared]));
  }

  get household(): Recipe[] {
    return this.#recipes.filter(({ id }) => !this.friendOf(id));
  }

  get ours(): Recipe[] {
    return [...this.#own.values()];
  }

  original(recipeId: string): Recipe | null {
    const own = this.#own.get(recipeId);
    const ours = own !== undefined && own.copiedFrom === null;
    return this.#base.get(recipeId) ?? (ours ? null : (this.#friends.get(recipeId)?.recipe ?? null));
  }

  removal(recipeId: string): Removal {
    if (this.original(recipeId) === null) {
      return 'remove';
    }
    return this.#own.has(recipeId) ? 'revert' : 'hide';
  }

  friendOf(recipeId: string): FriendRecipe | null {
    return this.#own.has(recipeId) ? null : (this.#friends.get(recipeId) ?? null);
  }

  sharedBy(friendId: string): Recipe[] {
    return this.#recipes.filter(({ id }) => this.friendOf(id)?.householdId === friendId);
  }

  from(friendId: string | null): Recipe[] {
    const shared = friendId === null ? [] : this.#sharedWithin(friendId);
    return shared.length > 0 ? shared : this.#recipes;
  }

  #sharedWithin(friendId: string): Recipe[] {
    return friendId === ALL_FRIENDS
      ? this.#recipes.filter(({ id }) => this.friendOf(id) !== null)
      : this.sharedBy(friendId);
  }
}
