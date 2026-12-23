import type { ShoppingRepositoryInterface } from '../courses/interface';
import type { ShoppingData } from '../courses/model';
import type { HouseholdGatewayInterface } from '../foyer/interface';
import type { Household } from '../foyer/model';
import type { RecipeRepositoryInterface } from '../recettes/interface';
import type { Recipe } from '../recettes/model';
import type { AppError } from '../shared/errors';

export type KitchenStatus = 'loading' | 'no-household' | 'ready' | 'error';

export type KitchenState = {
  status: KitchenStatus;
  household: Household | null;
  recipes: Recipe[];
  shopping: ShoppingData;
  error: AppError | null;
};

type KitchenPorts = {
  households: HouseholdGatewayInterface;
  recipes: RecipeRepositoryInterface;
  shopping: ShoppingRepositoryInterface;
};

const NO_SHOPPING: ShoppingData = { selection: [], extras: [], checks: [] };

const INITIAL: KitchenState = {
  status: 'loading',
  household: null,
  recipes: [],
  shopping: NO_SHOPPING,
  error: null,
};

/** Foyer, recettes et courses de l'utilisateur, tenus à jour en temps réel et observables par l'UI. */
export class KitchenStore {
  readonly #ports: KitchenPorts;
  readonly #listeners = new Set<() => void>();
  #state = INITIAL;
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
    this.#closeHousehold = this.#ports.households.watch(userId, this.#onHousehold, this.#onError);
  }

  close(): void {
    this.#closeHousehold?.();
    this.#closeHousehold = null;
    this.#stopData();
    this.#set(INITIAL);
  }

  #set(state: KitchenState) {
    this.#state = state;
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
        (recipes) => this.#receive('recipes', { recipes }),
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
