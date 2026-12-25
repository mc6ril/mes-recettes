import { NotedRecipe } from '../carnet/NotedRecipe';
import type { RecipeBookInterface, RecipeCollection, RecipeSources } from './interface';

export class RecipeBook implements RecipeBookInterface {
  readonly #sources: RecipeSources;

  constructor(sources: RecipeSources) {
    this.#sources = sources;
  }

  get collection(): RecipeCollection {
    const { base, own, removedIds, notebooks } = this.#sources;
    const baseIds = new Set(base.map(({ id }) => id));
    const replacedIds = new Set([...own.map(({ id }) => id), ...removedIds]);
    const shown = [...base.filter(({ id }) => !replacedIds.has(id)), ...own];
    return {
      recipes: shown.map((recipe) => new NotedRecipe(recipe, notebooks.get(recipe.id) ?? {}).recipe),
      base,
      ownIds: own.map(({ id }) => id),
      hiddenIds: removedIds.filter((id) => baseIds.has(id)),
    };
  }
}
