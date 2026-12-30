import type { BaseRepositoryInterface } from '../base/interface';
import type { Friend, FriendGatewayInterface, FriendInvitation, SentRequest } from '../friends/interface';
import type { HouseholdGatewayInterface } from '../household/interface';
import type { Household } from '../household/model';
import type { RecipeCollection, RecipeRepositoryInterface, RecipeSources } from '../recipe-book/interface';
import { RecipeBook } from '../recipe-book/RecipeBook';
import type { AppError } from '../shared/errors';
import type { PublicLink, PublicRecipeGatewayInterface } from '../sharing/interface';
import type { ShoppingRepositoryInterface } from '../shopping/interface';
import type { ShoppingData } from '../shopping/model';
import type { WeekRecipe, WeekRepositoryInterface } from '../week/interface';

export type KitchenStatus = 'loading' | 'no-household' | 'ready' | 'error';

export type KitchenState = RecipeCollection & {
  status: KitchenStatus;
  household: Household | null;
  shopping: ShoppingData;
  week: WeekRecipe[] | null;
  weekError: AppError | null;
  friends: Friend[];
  friendsError: AppError | null;
  received: FriendInvitation[];
  sent: SentRequest[];
  links: PublicLink[];
  admin: boolean | null;
  error: AppError | null;
};

type KitchenPorts = {
  households: HouseholdGatewayInterface;
  recipes: RecipeRepositoryInterface;
  shopping: ShoppingRepositoryInterface;
  week: Pick<WeekRepositoryInterface, 'watch'>;
  base: Pick<BaseRepositoryInterface, 'isAdmin'>;
  friends: Pick<FriendGatewayInterface, 'watch' | 'watchReceived' | 'watchSent'>;
  links: Pick<PublicRecipeGatewayInterface, 'watchLinks'>;
};

const NO_SHOPPING: ShoppingData = { selection: [], extras: [], checks: [] };

const INITIAL: KitchenState = {
  status: 'loading',
  household: null,
  recipes: [],
  base: [],
  ownIds: [],
  hiddenIds: [],
  friendRecipes: [],
  shopping: NO_SHOPPING,
  week: null,
  weekError: null,
  friends: [],
  friendsError: null,
  received: [],
  sent: [],
  links: [],
  admin: null,
  error: null,
};

/** Foyer, recettes et courses de l'utilisateur, tenus à jour en temps réel et observables par l'UI. */
export class KitchenStore {
  readonly #ports: KitchenPorts;
  readonly #listeners = new Set<() => void>();
  #state = INITIAL;
  #userId: string | null = null;
  #email: string | null = null;
  #admin: boolean | null = null;
  #sources: RecipeSources | null = null;
  #loaded = { recipes: false, shopping: false };
  #closeHousehold: (() => void) | null = null;
  #closeData: (() => void)[] = [];

  constructor(ports: KitchenPorts) {
    this.#ports = ports;
  }

  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  getSnapshot = (): KitchenState => this.#state;

  open(userId: string, email: string | null = null): void {
    this.close();
    this.#email = email?.toLowerCase() ?? null;
    this.#userId = userId;
    this.#closeHousehold = this.#ports.households.watch(userId, this.#onHousehold, this.#onError);
    void this.#ports.base.isAdmin(userId).then((admin) => {
      if (this.#userId === userId) {
        this.#admin = admin;
        this.#set(this.#state);
      }
    });
  }

  close(): void {
    this.#closeHousehold?.();
    this.#closeHousehold = null;
    this.#stopData();
    this.#userId = null;
    this.#email = null;
    this.#admin = null;
    this.#set(INITIAL);
  }

  #set(state: KitchenState) {
    this.#state = { ...state, admin: this.#admin };
    this.#listeners.forEach((listener) => listener());
  }

  #stopData() {
    this.#closeData.forEach((close) => close());
    this.#closeData = [];
    this.#sources = null;
    this.#loaded = { recipes: false, shopping: false };
  }

  #onError = (error: AppError) => this.#set({ ...this.#state, status: 'error', error });

  #onHousehold = (household: Household | null) => {
    if (household && household.id === this.#state.household?.id) {
      this.#set({ ...this.#state, household });
      return;
    }
    this.#stopData();
    if (!household) {
      this.#set({ ...INITIAL, status: 'no-household' });
      return;
    }
    this.#set({ ...INITIAL, household });
    this.#closeData = [
      this.#ports.recipes.watch(
        household.id,
        (sources) => {
          this.#sources = sources;
          this.#receive('recipes', new RecipeBook(sources, this.#state.friends).collection);
        },
        this.#onError,
      ),
      this.#ports.shopping.watch(
        household.id,
        (shopping) => this.#receive('shopping', { shopping }),
        this.#onError,
      ),
      this.#ports.week.watch(
        household.id,
        (week) => this.#set({ ...this.#state, week, weekError: null }),
        (weekError) => this.#set({ ...this.#state, weekError }),
      ),
      this.#ports.friends.watch(household.id, this.#onFriends, this.#onFriendsError),
      this.#ports.friends.watchSent(
        household.id,
        (sent) => this.#set({ ...this.#state, sent }),
        this.#onFriendsError,
      ),
      this.#ports.links.watchLinks(
        household.id,
        (links) => this.#set({ ...this.#state, links }),
        () => this.#set({ ...this.#state, links: [] }),
      ),
    ];
    if (this.#email) {
      this.#closeData.push(
        this.#ports.friends.watchReceived(
          this.#email,
          (received) => this.#set({ ...this.#state, received }),
          this.#onFriendsError,
        ),
      );
    }
  };

  #onFriendsError = (friendsError: AppError) => this.#set({ ...this.#state, friendsError });

  #onFriends = (friends: Friend[]) => {
    const collection = this.#sources ? new RecipeBook(this.#sources, friends).collection : {};
    this.#set({ ...this.#state, ...collection, friends, friendsError: null });
  };

  #receive(part: 'recipes' | 'shopping', data: Partial<KitchenState>) {
    this.#loaded[part] = true;
    const ready = this.#loaded.recipes && this.#loaded.shopping;
    this.#set({ ...this.#state, ...data, status: ready ? 'ready' : 'loading', error: null });
  }
}
