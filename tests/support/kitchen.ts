import {
  fakeBase,
  fakeFriends,
  fakeHouseholds,
  fakePublicRecipes,
  fakeRecipes,
  fakeShopping,
  fakeWeek,
  household,
  sources,
  user,
} from '@tests/support/fakes';
import { friend, recipe } from '@tests/support/fixtures';
import type { Recipe } from '@/core/domain/recipe/model';
import { toForm } from '@/core/domain/recipe-form/toForm';
import { KitchenStore } from '@/core/store/KitchenStore';
import { createBaseUseCases } from '@/core/use-cases/base/baseUseCases';
import { FriendUseCases } from '@/core/use-cases/friends/FriendUseCases';
import { createHouseholdUseCases } from '@/core/use-cases/household/householdUseCases';
import { createRecipeUseCases } from '@/core/use-cases/recipe/recipeUseCases';
import { createRecipeTransferUseCases } from '@/core/use-cases/recipe-transfer/recipeTransferUseCases';
import { SharingUseCases } from '@/core/use-cases/sharing/SharingUseCases';
import { createShoppingUseCases } from '@/core/use-cases/shopping/shoppingUseCases';
import { WeekUseCases } from '@/core/use-cases/week/WeekUseCases';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

export const NOW = new Date(2026, 11, 23, 12);

export const formOf = (saved: Recipe) => toForm(saved, kitchenLanguage.reader);

/** Tous les cas d'usage, branchés entre eux comme dans le container, sur de faux adapters. */
export const setup = (ready = true, base: Recipe[] = [], ownIds = ['cake', 'libre'], freeNote = '') => {
  const households = fakeHouseholds();
  const recipes = fakeRecipes();
  const shopping = fakeShopping();
  const week = fakeWeek();
  const shared = fakeBase();
  const friends = fakeFriends();
  const publicRecipes = fakePublicRecipes();
  const store = new KitchenStore({
    households: households.gateway,
    recipes: recipes.repository,
    shopping: shopping.repository,
    week: week.repository,
    base: shared.repository,
    friends: friends.gateway,
    links: publicRecipes.gateway,
  });
  store.open('jean');
  if (ready) {
    households.watches[0]?.emit(household());
    recipes.watches[0]?.emit(
      sources(
        [
          recipe({ id: 'cake', title: 'Cake', servings: 6, freeNote }),
          recipe({ id: 'libre', servings: null }),
        ].filter(({ id }) => ownIds.includes(id)),
        { base },
      ),
    );
    shopping.watches[0]?.emit({
      selection: [{ recipeId: 'cake', servings: 6 }],
      extras: [{ id: 'a', name: 'Éponges' }],
      checks: [{ key: 'farine', signature: '100 g', by: 'jean' }],
    });
  }
  const now = () => NOW;
  const friendUseCases = new FriendUseCases({
    store,
    friends: friends.gateway,
    newToken: () => 'jeton',
    now,
    currentUser: () => user(),
  });
  const weekUseCases = new WeekUseCases({
    compare: kitchenLanguage.compare,
    store,
    week: week.repository,
    shopping: shopping.repository,
    now,
  });
  const sharing = new SharingUseCases({
    language: kitchenLanguage,
    store,
    links: publicRecipes.gateway,
    recipes: recipes.repository,
    newToken: () => 'jeton',
    now,
    currentUser: () => user(),
  });
  const files: { name: string; content: string }[] = [];
  return {
    households,
    recipes,
    shopping,
    week,
    weekUseCases,
    files,
    shared,
    friends,
    publicRecipes,
    base: createBaseUseCases({
      language: kitchenLanguage,
      store,
      base: shared.repository,
      friends: friendUseCases,
    }),
    recipe: createRecipeUseCases({
      language: kitchenLanguage,
      store,
      recipes: recipes.repository,
      shopping: shopping.repository,
      newId: () => 'n1',
      currentUser: () => user(),
      now,
      friends: friendUseCases,
      sharing,
      week: weekUseCases,
    }),
    recipeTransfer: createRecipeTransferUseCases({
      language: kitchenLanguage,
      store,
      recipes: recipes.repository,
      download: { save: (file) => files.push(file) },
      now,
      friends: friendUseCases,
      sharing,
    }),
    shoppingUseCases: createShoppingUseCases({
      store,
      shopping: shopping.repository,
      week: weekUseCases,
      newId: () => 'n1',
    }),
    householdUseCases: createHouseholdUseCases({
      words: kitchenLanguage.words,
      store,
      households: households.gateway,
      currentUser: () => user(),
      newId: () => 'h1',
      newToken: () => 'jeton',
      now,
    }),
  };
};

/** Recette d'un foyer ami, déjà reçue. */
export const theirs = recipe({ id: 'soupe', title: 'Soupe', steps: ['Mixez.'] });

export const withFriend = (...args: Parameters<typeof setup>) => {
  const kitchen = setup(...args);
  kitchen.friends.watches[0]?.emit([friend({ recipes: [theirs] })]);
  return kitchen;
};
