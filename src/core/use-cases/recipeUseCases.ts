import { type AuthUser, firstNameOf } from '@/core/domain/auth/model';
import { BaseAdoption } from '@/core/domain/base/BaseAdoption';
import { BaseMatch } from '@/core/domain/base/BaseMatch';
import type { FileDownloadInterface } from '@/core/domain/device/interface';
import { RecipeHistory } from '@/core/domain/history/RecipeHistory';
import type { KitchenLanguage } from '@/core/domain/language/interface';
import { RecipeParts } from '@/core/domain/notebook/RecipeParts';
import type { RecipeRepositoryInterface } from '@/core/domain/recipe-book/interface';
import { RecipeOrigins } from '@/core/domain/recipe-book/RecipeOrigins';
import { fromForm } from '@/core/domain/recipe-form/fromForm';
import type { RecipeForm } from '@/core/domain/recipe-form/model';
import { exportRecipes } from '@/core/domain/recipe-transfer/exportRecipes';
import { parseRecipeFile } from '@/core/domain/recipe-transfer/parseRecipeFile';
import { planImport } from '@/core/domain/recipe-transfer/planImport';
import { VariantPlan } from '@/core/domain/recipe-transfer/VariantPlan';
import type { ShoppingRepositoryInterface } from '@/core/domain/shopping/interface';
import { fail, ok, type Result } from '@/core/shared/errors';
import { dayKey } from '@/core/shared/time';
import { currentHouseholdId, type KitchenReader } from './context';
import type { FriendUseCasesInterface, PublicSharingInterface, WeekUseCasesInterface } from './interface';

type RecipePorts = {
  language: KitchenLanguage;
  store: KitchenReader;
  recipes: RecipeRepositoryInterface;
  shopping: ShoppingRepositoryInterface;
  download: FileDownloadInterface;
  newId: () => string;
  currentUser: () => AuthUser | null;
  now: () => Date;
  sharing: Pick<FriendUseCasesInterface, 'share'>;
  links: Pick<PublicSharingInterface, 'forget'>;
  week: Pick<WeekUseCasesInterface, 'remove'>;
};

const SUFFIX_LENGTH = 8;

export type ImportReport = { added: number; updated: number; skipped: number; unshared: number };

export type SavedRecipe = { id: string; unshared: boolean };

export const createRecipeUseCases = ({
  language,
  store,
  recipes,
  shopping,
  download,
  newId,
  currentUser,
  now,
  sharing,
  links,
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
    const unshared = sharing.share(before, { saved: [signed] }) > 0;
    const cut = signed.keepPrivate ? links.forget([id]) : ok(undefined);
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
    sharing.share(before, { removedIds: [recipeId] });
    const cut = links.forget([recipeId]);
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

  /** Sans `replace`, une recette déjà présente reste telle quelle : elle a pu être modifiée depuis. */
  importFile: async (
    text: string,
    { replace }: { replace: boolean },
    onProgress: (done: number, total: number) => void,
  ): Promise<Result<ImportReport>> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const file = parseRecipeFile(text, language);
    if (!file.ok) {
      return file;
    }
    const before = store.getSnapshot();
    const known = new RecipeOrigins(before).household;
    const { added, updated, skipped } =
      'proposals' in file.value
        ? new VariantPlan(file.value, known, now().toISOString()).plan
        : planImport(file.value, known, replace);
    const changed = [...added, ...updated];
    const match = new BaseMatch(before.base);
    const own = changed.filter((recipe) => !match.matches(recipe));
    const shared = changed.filter((recipe) => match.matches(recipe));
    let savedCount = 0;
    const kept = await recipes.saveAll(householdId.value, own, (done) => {
      savedCount = done;
      onProgress(done, changed.length);
    });
    const written = own.slice(0, savedCount);
    const unshared = sharing.share(before, { saved: written });
    links.forget(written.filter(({ keepPrivate }) => keepPrivate).map(({ id }) => id));
    const saved =
      kept.ok && shared.length > 0
        ? await recipes.restoreAll(householdId.value, shared, (done) =>
            onProgress(own.length + done, changed.length),
          )
        : kept;
    return saved.ok ? ok({ added: added.length, updated: updated.length, skipped, unshared }) : saved;
  },

  /** Télécharge toutes les recettes du foyer ; renvoie leur nombre. */
  exportFile: (): Result<number> => {
    const kitchen = store.getSnapshot();
    if (kitchen.status !== 'ready') {
      return fail('household-not-ready');
    }
    const known = new RecipeOrigins(kitchen).household;
    const date = now();
    download.save({
      name: `mes-recettes-${dayKey(date)}.json`,
      content: exportRecipes(known, date, language.compare),
    });
    return ok(known.length);
  },
});

export type RecipeUseCases = ReturnType<typeof createRecipeUseCases>;
