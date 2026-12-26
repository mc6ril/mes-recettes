import type { BaseRepositoryInterface, RecipeCollection } from '../base/interface';
import { RecipeBook } from '../base/RecipeBook';
import type { ShoppingRepositoryInterface } from '../courses/interface';
import type { ShoppingData } from '../courses/model';
import type { HouseholdGatewayInterface } from '../foyer/interface';
import type { Household } from '../foyer/model';
import type { RecipeRepositoryInterface } from '../recettes/interface';
import type { AppError } from '../shared/errors';

export type KitchenStatus = 'loading' | 'no-household' | 'ready' | 'error';

export type KitchenState = RecipeCollection & {
  status: KitchenStatus;
  household: Household | null;
  shopping: ShoppingData;
  admin: boolean | null;
  error: AppError | null;
};

type KitchenPorts = {
  households: HouseholdGatewayInterface;
  recipes: RecipeRepositoryInterface;
  shopping: ShoppingRepositoryInterface;
  base: Pick<BaseRepositoryInterface, 'isAdmin'>;
};

const NO_SHOPPING: ShoppingData = { selection: [], extras: [], checks: [] };

const INITIAL: KitchenState = {
  status: 'loading',
  household: null,
  recipes: [],
  base: [],
  ownIds: [],
  hiddenIds: [],
  shopping: NO_SHOPPING,
  admin: null,
  error: null,
};

/** Foyer, recettes et courses de l'utilisateur, tenus à jour en temps réel et observables par l'UI. */
export class KitchenStore {
  readonly #ports: KitchenPorts;
  readonly #listeners = new Set<() => void>();
  #state = INITIAL;
  #userId: string | null = null;
  #admin: boolean | null = null;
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

  open(userId: string): void {
    this.close();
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
        (sources) => this.#receive('recipes', new RecipeBook(sources).collection),
        this.#onError,
      ),
      this.#ports.shopping.watch(
        household.id,
        (shopping) => this.#receive('shopping', { shopping }),
        this.#onError,
      ),
    ];
  };

  #receive(part: 'recipes' | 'shopping', data: Partial<KitchenState>) {
    this.#loaded[part] = true;
    const ready = this.#loaded.recipes && this.#loaded.shopping;
    this.#set({ ...this.#state, ...data, status: ready ? 'ready' : 'loading', error: null });
  }
}
