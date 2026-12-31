import { createFirebaseAuthGateway } from '@/adapters/auth/firebaseAuth';
import { registerAppUpdate } from '@/adapters/browser/appUpdate';
import { BrowserInstallDevice } from '@/adapters/browser/BrowserInstallDevice';
import { browserCookingDevice } from '@/adapters/browser/cookingDevice';
import { browserFileDownload } from '@/adapters/browser/fileDownload';
import { browserLinkSharer } from '@/adapters/browser/linkSharer';
import { browserTextFileReader } from '@/adapters/browser/textFileReader';
import { firebaseApp } from '@/adapters/firebase/firebaseApp';
import { BrowserDatabase } from '@/adapters/firestore/database/BrowserDatabase';
import { FirestoreBase } from '@/adapters/firestore/repositories/FirestoreBase';
import { FirestoreFriends } from '@/adapters/firestore/repositories/FirestoreFriends';
import { FirestoreHouseholds } from '@/adapters/firestore/repositories/FirestoreHouseholds';
import { FirestorePublicRecipes } from '@/adapters/firestore/repositories/FirestorePublicRecipes';
import { FirestoreRecipes } from '@/adapters/firestore/repositories/FirestoreRecipes';
import { FirestoreShopping } from '@/adapters/firestore/repositories/FirestoreShopping';
import { FirestoreWeek } from '@/adapters/firestore/repositories/FirestoreWeek';
import { watchBrowserNetwork } from '@/adapters/firestore/sync/browserNetwork';
import { SyncMonitor } from '@/adapters/firestore/sync/SyncMonitor';
import { randomId } from '@/adapters/ids/randomIdGenerator';
import { randomToken } from '@/adapters/ids/randomToken';
import { BrowserSyncMarks } from '@/adapters/storage/BrowserSyncMarks';
import { browserDevicePreferences } from '@/adapters/storage/devicePreferences';
import { browserPendingInvitation } from '@/adapters/storage/pendingInvitation';
import { googleSignInMode } from '@/core/domain/auth/googleSignInMode';
import { AppInstall } from '@/core/domain/install/AppInstall';
import { RecipeCodec } from '@/core/domain/recipe-storage/RecipeCodec';
import { AuthSession } from '@/core/store/AuthSession';
import { KitchenStore } from '@/core/store/KitchenStore';
import { AccountUseCases } from '@/core/use-cases/account/AccountUseCases';
import { createAuthUseCases } from '@/core/use-cases/auth/authUseCases';
import { bindUserData } from '@/core/use-cases/auth/userData';
import { createBaseUseCases } from '@/core/use-cases/base/baseUseCases';
import { FriendUseCases } from '@/core/use-cases/friends/FriendUseCases';
import { createHouseholdUseCases } from '@/core/use-cases/household/householdUseCases';
import { createRecipeUseCases } from '@/core/use-cases/recipe/recipeUseCases';
import { createRecipeTransferUseCases } from '@/core/use-cases/recipe-transfer/recipeTransferUseCases';
import { SharingUseCases } from '@/core/use-cases/sharing/SharingUseCases';
import { createShoppingUseCases } from '@/core/use-cases/shopping/shoppingUseCases';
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
  watchBrowserNetwork(sync);

  const codec = new RecipeCodec(language);
  const base = new FirestoreBase(database.open, codec);
  const households = new FirestoreHouseholds(database.open);
  const recipeRepository = new FirestoreRecipes(database.open, sync, marks, now, codec);
  const shoppingRepository = new FirestoreShopping(database.open, sync);
  const weekRepository = new FirestoreWeek(database.open, sync);

  const friendGateway = new FirestoreFriends(database.open, sync, codec);

  const publicRecipes = new FirestorePublicRecipes(database.open, sync, codec);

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

  const start = () => {
    friends.follow();
    bindUserData({
      session,
      store: kitchen,
      localData: database,
      onClearError: (error) => console.warn('Données locales non effacées', error),
    });
    session.start();
  };

  return {
    start,
    language,
    session,
    googleMode,
    kitchen,
    sync,
    auth: createAuthUseCases({ gateway: session, flush }),
    account: new AccountUseCases({
      auth: session,
      households,
      friends: friendGateway,
      links: publicRecipes,
      store: kitchen,
      currentUser,
      flush,
    }),
    recipes: createRecipeUseCases({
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
    recipeTransfer: createRecipeTransferUseCases({
      language,
      store: kitchen,
      recipes: recipeRepository,
      download: browserFileDownload,
      now,
      friends,
      sharing,
    }),
    base: createBaseUseCases({ language, store: kitchen, base, friends }),
    friends,
    sharing,
    shopping: createShoppingUseCases({
      store: kitchen,
      shopping: shoppingRepository,
      week,
      newId: randomId,
    }),
    week,
    household: createHouseholdUseCases({
      words: language.words,
      store: kitchen,
      households,
      currentUser,
      newId: randomId,
      newToken: randomToken,
      now,
    }),
    pendingInvitation: browserPendingInvitation(window.localStorage, 'mes-recettes:invitation'),
    pendingFriendInvitation: browserPendingInvitation(window.localStorage, 'mes-recettes:invitation-ami'),
    pendingSharedRecipe: browserPendingInvitation(window.localStorage, 'mes-recettes:recette-partagee'),
    preferences: browserDevicePreferences(window.localStorage),
    cookingDevice: browserCookingDevice,
    files: browserTextFileReader,
    links: browserLinkSharer,
    appUpdate: registerAppUpdate(import.meta.env.PROD),
    appInstall: new AppInstall(new BrowserInstallDevice()),
  };
};

export type Container = ReturnType<typeof createContainer>;
