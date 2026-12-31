import { NotedRecipe } from '@/core/domain/notebook/NotedRecipe';
import type { Recipe } from '@/core/domain/recipe/model';
import type {
  FriendRecipe,
  FriendShelf,
  RecipeBookInterface,
  RecipeCollection,
  RecipeSources,
} from './interface';

export class RecipeBook implements RecipeBookInterface {
  readonly #sources: RecipeSources;
  readonly #friends: FriendShelf[];

  constructor(sources: RecipeSources, friends: FriendShelf[]) {
    this.#sources = sources;
    this.#friends = friends;
  }

  get collection(): RecipeCollection {
    const { base, own, removedIds, notebooks } = this.#sources;
    const friendRecipes = this.#friendRecipes(base);
    const borrowed = friendRecipes.map(({ recipe }) => recipe);
    const originalIds = new Set([...base, ...borrowed].map(({ id }) => id));
    const replacedIds = new Set([...own.map(({ id }) => id), ...removedIds]);
    const shown = [
      ...base.filter(({ id }) => !replacedIds.has(id)),
      ...own,
      ...borrowed.filter(({ id }) => !replacedIds.has(id)),
    ];
    return {
      recipes: shown.map((recipe) => new NotedRecipe(recipe, notebooks.get(recipe.id) ?? {}).recipe),
      base,
      ownIds: own.map(({ id }) => id),
      hiddenIds: removedIds.filter((id) => originalIds.has(id)),
      friendRecipes,
    };
  }

  #friendRecipes(base: Recipe[]): FriendRecipe[] {
    const taken = new Set(base.map(({ id }) => id));
    const found: FriendRecipe[] = [];
    for (const { id: householdId, name: householdName, recipes } of this.#friends) {
      for (const recipe of recipes) {
        if (!taken.has(recipe.id)) {
          taken.add(recipe.id);
          found.push({ householdId, householdName, recipe });
        }
      }
    }
    return found;
  }
}
