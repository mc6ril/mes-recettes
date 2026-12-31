import { createFirebaseAuthGateway } from '@/adapters/auth/firebaseAuth';
import { BrowserAppUpdate } from '@/adapters/browser/BrowserAppUpdate';
import { BrowserCookingDevice } from '@/adapters/browser/BrowserCookingDevice';
import { BrowserFileDownload } from '@/adapters/browser/BrowserFileDownload';
import { BrowserInstallDevice } from '@/adapters/browser/BrowserInstallDevice';
import { BrowserLinkSharer } from '@/adapters/browser/BrowserLinkSharer';
import { BrowserNetwork } from '@/adapters/browser/BrowserNetwork';
import { BrowserTextFileReader } from '@/adapters/browser/BrowserTextFileReader';
import { JsonRecipeFiles } from '@/adapters/files/JsonRecipeFiles';
import { firebaseApp } from '@/adapters/firebase/firebaseApp';
import { BrowserDatabase } from '@/adapters/firestore/database/BrowserDatabase';
import { FirestoreBase } from '@/adapters/firestore/repositories/FirestoreBase';
import { FirestoreFriends } from '@/adapters/firestore/repositories/FirestoreFriends';
import { FirestoreHouseholds } from '@/adapters/firestore/repositories/FirestoreHouseholds';
import { FirestorePublicRecipes } from '@/adapters/firestore/repositories/FirestorePublicRecipes';
import { FirestoreRecipes } from '@/adapters/firestore/repositories/FirestoreRecipes';
import { FirestoreShopping } from '@/adapters/firestore/repositories/FirestoreShopping';
import { FirestoreWeek } from '@/adapters/firestore/repositories/FirestoreWeek';
import { FirestoreWriter } from '@/adapters/firestore/sync/FirestoreWriter';
import { randomId } from '@/adapters/ids/randomIdGenerator';
import { randomToken } from '@/adapters/ids/randomToken';
import { RecipeCodec } from '@/adapters/recipes/RecipeCodec';
import { BrowserDevicePreferences } from '@/adapters/storage/BrowserDevicePreferences';
import { BrowserPendingInvitation } from '@/adapters/storage/BrowserPendingInvitation';
import { BrowserSyncMarks } from '@/adapters/storage/BrowserSyncMarks';
import { googleSignInMode } from '@/core/domain/auth/googleSignInMode';
import { AppInstall } from '@/core/domain/install/AppInstall';
import { StorageRules } from '@/core/domain/recipe-storage/StorageRules';
import { AuthSession } from '@/core/store/AuthSession';
import { KitchenStore } from '@/core/store/KitchenStore';
import { SyncMonitor } from '@/core/store/SyncMonitor';
import { AccountUseCases } from '@/core/use-cases/account/AccountUseCases';
import { AuthUseCases } from '@/core/use-cases/auth/AuthUseCases';
import { UserDataUseCases } from '@/core/use-cases/auth/UserDataUseCases';
import { BaseUseCases } from '@/core/use-cases/base/BaseUseCases';
import { FriendUseCases } from '@/core/use-cases/friends/FriendUseCases';
import { HouseholdUseCases } from '@/core/use-cases/household/HouseholdUseCases';
import { RecipeUseCases } from '@/core/use-cases/recipe/RecipeUseCases';
import { RecipeTransferUseCases } from '@/core/use-cases/recipe-transfer/RecipeTransferUseCases';
import { SharingUseCases } from '@/core/use-cases/sharing/SharingUseCases';
import { ShoppingUseCases } from '@/core/use-cases/shopping/ShoppingUseCases';
import { WeekUseCases } from '@/core/use-cases/week/WeekUseCases';
import { kitchenLanguage as language } from '@/ui/locales/kitchenLanguage';

const SIGN_OUT_FLUSH_MS = 5000;

/** Seul endroit qui associe les ports du core à leurs adapters. */
export const createContainer = () => {
  const emulated = import.meta.env.VITE_USE_EMULATORS === 'true';
  const app = firebaseApp(import.meta.env);
  const now = () => new Date();
  const marks = new BrowserSyncMarks(window.localStorage);
  const database = new BrowserDatabase(app, emulated, marks);
  const sync = new SyncMonitor();
  const writer = new FirestoreWriter(sync);
  new BrowserNetwork().follow((online) => sync.setOnline(online));

  const reading = { ...language, rules: new StorageRules(language.catalogue) };
  const codec = new RecipeCodec(reading);
  const recipeFiles = new JsonRecipeFiles(reading);
  const base = new FirestoreBase(database.open, codec);
  const households = new FirestoreHouseholds(database.open);
  const recipeRepository = new FirestoreRecipes(database.open, writer, marks, now, codec);
  const shoppingRepository = new FirestoreShopping(database.open, writer);
  const weekRepository = new FirestoreWeek(database.open, writer);

  const friendGateway = new FirestoreFriends(database.open, writer, codec);

  const publicRecipes = new FirestorePublicRecipes(database.open, writer, codec);

  const googleMode = googleSignInMode({
    userAgent: navigator.userAgent,
    touchPoints: navigator.maxTouchPoints,
    host: window.location.host,
    authDomain: app?.options.authDomain ?? '',
  });
  const session = new AuthSession(app ? createFirebaseAuthGateway(app, emulated, googleMode) : null);
  const kitchen = new KitchenStore({
    households,
    recipes: recipeRepository,
    shopping: shoppingRepository,
    week: weekRepository,
    base,
    friends: friendGateway,
    links: publicRecipes,
  });
  const currentUser = () => session.getSnapshot().user;
  const friends = new FriendUseCases({
    store: kitchen,
    friends: friendGateway,
    newToken: randomToken,
    now,
    currentUser,
  });

  const sharing = new SharingUseCases({
    language,
    store: kitchen,
    links: publicRecipes,
    recipes: recipeRepository,
    newToken: randomToken,
    now,
    currentUser,
  });

  const week = new WeekUseCases({
    compare: language.compare,
    store: kitchen,
    week: weekRepository,
    shopping: shoppingRepository,
    now,
  });

  const flush = () => sync.flush(SIGN_OUT_FLUSH_MS);

  const userData = new UserDataUseCases({
    session,
    store: kitchen,
    localData: database,
    onClearError: (error) => console.warn('Données locales non effacées', error),
  });

  const appUpdate = new BrowserAppUpdate();

  const start = () => {
    friends.follow();
    userData.follow();
    appUpdate.start(import.meta.env.PROD);
    session.start();
  };

  return {
    start,
    language,
    session,
    googleMode,
    kitchen,
    sync,
    auth: new AuthUseCases({ gateway: session, flush }),
    account: new AccountUseCases({
      auth: session,
      households,
      friends: friendGateway,
      links: publicRecipes,
      store: kitchen,
      currentUser,
      flush,
    }),
    recipes: new RecipeUseCases({
      language,
      store: kitchen,
      recipes: recipeRepository,
      shopping: shoppingRepository,
      newId: randomId,
      currentUser,
      now,
      friends,
      sharing,
      week,
    }),
    recipeTransfer: new RecipeTransferUseCases({
      compare: language.compare,
      files: recipeFiles,
      store: kitchen,
      recipes: recipeRepository,
      download: new BrowserFileDownload(),
      now,
      friends,
      sharing,
    }),
    base: new BaseUseCases({ language, files: recipeFiles, store: kitchen, base, friends }),
    friends,
    sharing,
    shopping: new ShoppingUseCases({
      store: kitchen,
      shopping: shoppingRepository,
      week,
      newId: randomId,
    }),
    week,
    household: new HouseholdUseCases({
      words: language.words,
      store: kitchen,
      households,
      currentUser,
      newId: randomId,
      newToken: randomToken,
      now,
    }),
    pendingInvitation: new BrowserPendingInvitation(window.localStorage, 'mes-recettes:invitation'),
    pendingFriendInvitation: new BrowserPendingInvitation(window.localStorage, 'mes-recettes:invitation-ami'),
    pendingSharedRecipe: new BrowserPendingInvitation(window.localStorage, 'mes-recettes:recette-partagee'),
    preferences: new BrowserDevicePreferences(window.localStorage),
    cookingDevice: new BrowserCookingDevice(),
    files: new BrowserTextFileReader(),
    links: new BrowserLinkSharer(),
    appUpdate,
    appInstall: new AppInstall(new BrowserInstallDevice()),
  };
};

export type Container = ReturnType<typeof createContainer>;
