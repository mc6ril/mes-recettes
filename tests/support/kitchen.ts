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
  stubRecipeFiles,
  user,
} from '@tests/support/fakes';
import { friend, recipe } from '@tests/support/fixtures';
import type { Recipe } from '@/core/domain/recipe/model';
import { KitchenStore } from '@/core/store/KitchenStore';
import { BaseUseCases } from '@/core/use-cases/base/BaseUseCases';
import { FriendUseCases } from '@/core/use-cases/friends/FriendUseCases';
import { HouseholdUseCases } from '@/core/use-cases/household/HouseholdUseCases';
import { toForm } from '@/core/use-cases/recipe/form/toForm';
import { RecipeUseCases } from '@/core/use-cases/recipe/RecipeUseCases';
import { RecipeTransferUseCases } from '@/core/use-cases/recipe-transfer/RecipeTransferUseCases';
import { SharingUseCases } from '@/core/use-cases/sharing/SharingUseCases';
import { ShoppingUseCases } from '@/core/use-cases/shopping/ShoppingUseCases';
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
  const { files: recipeFiles, holding } = stubRecipeFiles();
  const files: { name: string; content: string }[] = [];
  return {
    households,
    recipes,
    shopping,
    week,
    weekUseCases,
    files,
    holding,
    shared,
    friends,
    publicRecipes,
    base: new BaseUseCases({
      language: kitchenLanguage,
      files: recipeFiles,
      store,
      base: shared.repository,
      friends: friendUseCases,
    }),
    recipe: new RecipeUseCases({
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
    recipeTransfer: new RecipeTransferUseCases({
      compare: kitchenLanguage.compare,
      files: recipeFiles,
      store,
      recipes: recipes.repository,
      download: { save: (file) => files.push(file) },
      now,
      friends: friendUseCases,
      sharing,
    }),
    shoppingUseCases: new ShoppingUseCases({
      store,
      shopping: shopping.repository,
      week: weekUseCases,
      newId: () => 'n1',
    }),
    householdUseCases: new HouseholdUseCases({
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
