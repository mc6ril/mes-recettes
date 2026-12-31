import { firstNameOf } from '@/core/domain/auth/model';
import { BasePublication } from '@/core/domain/base/BasePublication';
import { RecipeHistory } from '@/core/domain/history/RecipeHistory';
import type { PublicLink, PublicRecipe } from '@/core/domain/sharing/interface';
import { ShareableRecipes } from '@/core/domain/sharing/ShareableRecipes';
import { fail, ok, type Result } from '@/core/shared/errors';
import type { PublicSharingInterface, PublicSharingPorts } from './interface';

export class PublicSharing implements PublicSharingInterface {
  readonly #ports: PublicSharingPorts;

  constructor(ports: PublicSharingPorts) {
    this.#ports = ports;
  }

  async share(recipeId: string): Promise<Result<string>> {
    const kitchen = this.#ports.store.getSnapshot();
    if (!kitchen.household) {
      return fail('household-not-ready');
    }
    const found = new ShareableRecipes(kitchen).find(recipeId);
    if (!found) {
      return fail('recipe-not-shareable');
    }
    const link = this.#linkOf(recipeId);
    const token = link?.token ?? this.#ports.newToken();
    const published = await this.#ports.links.publish(
      { token, householdId: kitchen.household.id, recipe: new BasePublication(found).recipe },
      { renewed: link !== null },
    );
    return published.ok ? ok(token) : published;
  }

  async stop(recipeId: string): Promise<Result<void>> {
    const { household } = this.#ports.store.getSnapshot();
    if (!household) {
      return fail('household-not-ready');
    }
    const link = this.#linkOf(recipeId);
    return link ? this.#ports.links.withdraw(household.id, link) : ok(undefined);
  }

  forget(recipeIds: string[]): Result<void> {
    const { household } = this.#ports.store.getSnapshot();
    if (!household) {
      return fail('household-not-ready');
    }
    for (const recipeId of recipeIds) {
      const link = this.#linkOf(recipeId);
      const dropped = link ? this.#ports.links.drop(household.id, link) : ok(undefined);
      if (!dropped.ok) {
        return dropped;
      }
    }
    return ok(undefined);
  }

  async open(token: string): Promise<Result<PublicRecipe>> {
    const read = await this.#ports.links.read(token);
    if (!read.ok) {
      return read;
    }
    return read.value ? ok(read.value) : fail('shared-recipe-not-found');
  }

  async add(token: string): Promise<Result<string>> {
    const opened = await this.open(token);
    if (!opened.ok) {
      return opened;
    }
    const { household, recipes, status } = this.#ports.store.getSnapshot();
    if (!household || status !== 'ready') {
      return fail('household-not-ready');
    }
    const { householdId, recipe } = opened.value;
    if (recipes.some(({ id }) => id === recipe.id)) {
      return ok(recipe.id);
    }
    const signed = new RecipeHistory(null, { ...recipe, copiedFrom: householdId }).signed({
      at: this.#ports.now().toISOString(),
      by: firstNameOf(this.#ports.currentUser(), this.#ports.language.words.author),
    });
    const saved = this.#ports.recipes.save(household.id, signed);
    return saved.ok ? ok(recipe.id) : saved;
  }

  report(token: string): Promise<Result<void>> {
    return this.#ports.links.report(token);
  }

  reported(): Promise<Result<PublicRecipe[]>> {
    return this.#ports.links.reported();
  }

  dismiss(token: string): Promise<Result<void>> {
    return this.#ports.links.dismiss(token);
  }

  moderate(shared: PublicRecipe): Promise<Result<void>> {
    return this.#ports.links.moderate(shared);
  }

  #linkOf(recipeId: string): PublicLink | null {
    return this.#ports.store.getSnapshot().links.find((link) => link.recipeId === recipeId) ?? null;
  }
}
