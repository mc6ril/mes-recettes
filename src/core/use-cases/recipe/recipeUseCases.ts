import { type AuthUser, firstNameOf } from '@/core/domain/auth/model';
import { BaseAdoption } from '@/core/domain/base/BaseAdoption';
import { BaseMatch } from '@/core/domain/base/BaseMatch';
import { RecipeHistory } from '@/core/domain/history/RecipeHistory';
import type { KitchenLanguage } from '@/core/domain/language/interface';
import { RecipeParts } from '@/core/domain/notebook/RecipeParts';
import type { RecipeRepositoryInterface } from '@/core/domain/recipe-book/interface';
import { RecipeOrigins } from '@/core/domain/recipe-book/RecipeOrigins';
import { fromForm } from '@/core/domain/recipe-form/fromForm';
import type { RecipeForm } from '@/core/domain/recipe-form/model';
import type { ShoppingRepositoryInterface } from '@/core/domain/shopping/interface';
import { fail, ok, type Result } from '@/core/shared/errors';
import { dayKey } from '@/core/shared/time';
import { currentHouseholdId } from '@/core/store/currentHouseholdId';
import type { KitchenReaderInterface } from '@/core/store/interface';
import type { FriendUseCasesInterface } from '@/core/use-cases/friends/interface';
import type { SharingUseCasesInterface } from '@/core/use-cases/sharing/interface';
import type { WeekUseCasesInterface } from '@/core/use-cases/week/interface';

type RecipePorts = {
  language: KitchenLanguage;
  store: KitchenReaderInterface;
  recipes: RecipeRepositoryInterface;
  shopping: ShoppingRepositoryInterface;
  newId: () => string;
  currentUser: () => AuthUser | null;
  now: () => Date;
  friends: Pick<FriendUseCasesInterface, 'share'>;
  sharing: Pick<SharingUseCasesInterface, 'forget'>;
  week: Pick<WeekUseCasesInterface, 'remove'>;
};

const SUFFIX_LENGTH = 8;

export type SavedRecipe = { id: string; unshared: boolean };

export const createRecipeUseCases = ({
  language,
  store,
  recipes,
  shopping,
  newId,
  currentUser,
  now,
  friends,
  sharing,
  week,
}: RecipePorts) => ({
  /** Crée la recette, ou modifie celle d'identifiant `recipeId`. */
  save: (form: RecipeForm, recipeId: string | null): Result<SavedRecipe> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const before = store.getSnapshot();
    const origins = new RecipeOrigins(before);
    const existing = before.recipes.find(({ id }) => id === recipeId) ?? null;
    const recipe = fromForm(form, { existing, suffix: newId().slice(0, SUFFIX_LENGTH), language });
    if (!recipe.ok) {
      return recipe;
    }
    const { id } = recipe.value;
    const original = origins.original(id);
    if (original && new BaseMatch([original]).matches(recipe.value)) {
      const restored = before.ownIds.includes(id)
        ? recipes.restore(householdId.value, recipe.value)
        : ok(undefined);
      return restored.ok ? ok({ id, unshared: false }) : restored;
    }
    const copiedFrom = origins.friendOf(id)?.householdId ?? recipe.value.copiedFrom;
    const signed = new RecipeHistory(existing, { ...recipe.value, copiedFrom }).signed({
      at: now().toISOString(),
      by: firstNameOf(currentUser(), language.words.author),
    });
    const saved = recipes.save(householdId.value, signed);
    if (!saved.ok) {
      return saved;
    }
    const unshared = friends.share(before, { saved: [signed] }) > 0;
    const cut = signed.keepPrivate ? sharing.forget([id]) : ok(undefined);
    return cut.ok ? ok({ id, unshared }) : cut;
  },

  remove: (recipeId: string): Result<void> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const before = store.getSnapshot();
    const removed = new RecipeOrigins(before).original(recipeId)
      ? recipes.hide(householdId.value, recipeId)
      : recipes.remove(householdId.value, recipeId);
    if (!removed.ok) {
      return removed;
    }
    friends.share(before, { removedIds: [recipeId] });
    const cut = sharing.forget([recipeId]);
    if (!cut.ok) {
      return cut;
    }
    const forgotten = week.remove(recipeId);
    const selected = before.shopping.selection.some((choice) => choice.recipeId === recipeId);
    return forgotten.ok && selected ? shopping.unselect(householdId.value, recipeId) : forgotten;
  },

  show: (recipeId: string): Result<void> => {
    const householdId = currentHouseholdId(store);
    return householdId.ok ? recipes.show(householdId.value, recipeId) : householdId;
  },

  /** Abandonne la version du foyer pour l'originale, de la base commune ou d'un ami. */
  revert: (recipeId: string): Result<void> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const before = store.getSnapshot();
    const original = new RecipeOrigins(before).original(recipeId);
    const current = before.recipes.find(({ id }) => id === recipeId);
    return original && current
      ? recipes.restore(householdId.value, { ...original, ...new RecipeParts(current).notebook })
      : fail('recipe-not-found');
  },

  /** Rend à la base commune les recettes que le foyer n'a pas changées ; renvoie leur nombre. */
  adoptBase: async (): Promise<Result<number>> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const same = new BaseAdoption(store.getSnapshot()).recipes;
    const restored = await recipes.restoreAll(householdId.value, same, () => {});
    return restored.ok ? ok(same.length) : restored;
  },

  setFreeNote: (recipeId: string, text: string): Result<void> => {
    const householdId = currentHouseholdId(store);
    return householdId.ok ? recipes.setFreeNote(householdId.value, recipeId, text.trim()) : householdId;
  },

  markCooked: (recipeId: string): Result<void> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const cooked = recipes.addCooked(householdId.value, recipeId, dayKey(now()));
    return cooked.ok ? week.remove(recipeId) : cooked;
  },
});

export type RecipeUseCases = ReturnType<typeof createRecipeUseCases>;
