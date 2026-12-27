import type { Friend, FriendGatewayInterface, FriendInvitation, SentRequest } from '@/core/amis/interface';
import type { AuthGatewayInterface, AuthListener } from '@/core/auth/interface';
import type { AuthUser } from '@/core/auth/model';
import type { BaseRepositoryInterface, RecipeSources } from '@/core/base/interface';
import type { ShoppingRepositoryInterface } from '@/core/courses/interface';
import type { ShoppingData } from '@/core/courses/model';
import type { HouseholdGatewayInterface } from '@/core/foyer/interface';
import type { Household, Invitation } from '@/core/foyer/model';
import type { RecipeRepositoryInterface } from '@/core/recettes/interface';
import type { Recipe } from '@/core/recettes/model';
import type { AppError } from '@/core/shared/errors';
import { ok } from '@/core/shared/errors';

export const user = (overrides: Partial<AuthUser> = {}): AuthUser => ({
  id: 'jean',
  email: 'jean.d@exemple.fr',
  displayName: 'Jean',
  emailVerified: true,
  ...overrides,
});

export const household = (overrides: Partial<Household> = {}): Household => ({
  id: 'foyer',
  name: 'Chez nous',
  ownerId: 'jean',
  memberIds: ['jean'],
  memberNames: { jean: 'Jean' },
  ...overrides,
});

export class FakeAuthGateway implements AuthGatewayInterface {
  listener: AuthListener = () => {};
  current: AuthUser | null = null;
  stopped = 0;

  onChange(listener: AuthListener) {
    this.listener = listener;
    return () => {
      this.stopped += 1;
    };
  }
  async signUp() {
    return ok(user({ emailVerified: false }));
  }
  async signIn() {
    return ok(user());
  }
  async signInWithGoogle() {
    return ok(user());
  }
  async signOut() {
    this.listener(null);
    return ok(undefined);
  }
  async sendPasswordReset() {
    return ok(undefined);
  }
  async sendEmailVerification() {
    return ok(undefined);
  }
  async reloadUser() {
    return ok(this.current);
  }
}

type Watch<T> = {
  householdId: string;
  emit: (value: T) => void;
  fail: (error: AppError) => void;
  closed: boolean;
};

/** Mémorise les écoutes ouvertes pour que le test joue le rôle du serveur. */
const watcher = <T>() => {
  const watches: Watch<T>[] = [];
  const watch = (householdId: string, onChange: (value: T) => void, onError: (error: AppError) => void) => {
    const entry: Watch<T> = { householdId, emit: onChange, fail: onError, closed: false };
    watches.push(entry);
    return () => {
      entry.closed = true;
    };
  };
  return { watches, watch };
};

export const fakeRecipes = () => {
  const { watches, watch } = watcher<RecipeSources>();
  const calls: unknown[][] = [];
  const repository: RecipeRepositoryInterface = {
    watch,
    save: (...args) => {
      calls.push(['save', ...args]);
      return ok(undefined);
    },
    remove: (...args) => {
      calls.push(['remove', ...args]);
      return ok(undefined);
    },
    hide: (...args) => {
      calls.push(['hide', ...args]);
      return ok(undefined);
    },
    show: (...args) => {
      calls.push(['show', ...args]);
      return ok(undefined);
    },
    restore: (...args) => {
      calls.push(['restore', ...args]);
      return ok(undefined);
    },
    restoreAll: async (householdId, recipes) => {
      calls.push(['restoreAll', householdId, recipes]);
      return ok(undefined);
    },
    setFreeNote: (...args) => {
      calls.push(['setFreeNote', ...args]);
      return ok(undefined);
    },
    addCooked: (...args) => {
      calls.push(['addCooked', ...args]);
      return ok(undefined);
    },
    saveAll: async (householdId, recipes, onProgress) => {
      calls.push(['saveAll', householdId, recipes]);
      onProgress(recipes.length);
      return ok(undefined);
    },
  };
  return { watches, calls, repository };
};

export const sources = (own: Recipe[], overrides: Partial<RecipeSources> = {}): RecipeSources => ({
  base: [],
  own,
  removedIds: [],
  notebooks: new Map(),
  ...overrides,
});

export const fakeBase = (admin = false) => {
  const calls: unknown[][] = [];
  const repository: BaseRepositoryInterface = {
    isAdmin: async () => admin,
    publish: async (recipes) => {
      calls.push(['publish', recipes]);
      return ok(undefined);
    },
    withdraw: async (recipeId) => {
      calls.push(['withdraw', recipeId]);
      return ok(undefined);
    },
  };
  return { calls, repository };
};

export const fakeShopping = () => {
  const { watches, watch } = watcher<ShoppingData>();
  const calls: unknown[][] = [];
  const record =
    (name: string) =>
    (...args: unknown[]) => {
      calls.push([name, ...args]);
      return ok(undefined);
    };
  const repository: ShoppingRepositoryInterface = {
    watch,
    select: record('select'),
    unselect: record('unselect'),
    addExtra: record('addExtra'),
    removeExtra: record('removeExtra'),
    check: record('check'),
    uncheck: record('uncheck'),
    clear: record('clear'),
  };
  return { watches, calls, repository };
};

export const fakeHouseholds = () => {
  const { watches, watch } = watcher<Household | null>();
  const calls: unknown[][] = [];
  const invitations = new Map<string, Invitation>();
  const record =
    (name: string) =>
    async (...args: unknown[]) => {
      calls.push([name, ...args]);
      return ok(undefined);
    };
  const gateway: HouseholdGatewayInterface = {
    watch,
    create: record('create'),
    rename: record('rename'),
    createInvitation: record('createInvitation'),
    readInvitation: async (token) => ok(invitations.get(token) ?? null),
    acceptInvitation: record('acceptInvitation'),
    removeMember: record('removeMember'),
  };
  return { watches, calls, invitations, gateway };
};

export const fakeFriends = () => {
  const { watches, watch } = watcher<Friend[]>();
  const received = watcher<FriendInvitation[]>();
  const sent = watcher<SentRequest[]>();
  const calls: unknown[][] = [];
  const invitations = new Map<string, FriendInvitation>();
  const gateway: FriendGatewayInterface = {
    watch,
    watchReceived: received.watch,
    watchSent: sent.watch,
    withdraw: async (...args) => {
      calls.push(['withdraw', ...args]);
      return ok(undefined);
    },
    createInvitation: async (...args) => {
      calls.push(['createInvitation', ...args]);
      return ok(undefined);
    },
    readInvitation: async (token) => ok(invitations.get(token) ?? null),
    accept: async (...args) => {
      calls.push(['accept', ...args]);
      return ok(undefined);
    },
    answer: (...args) => {
      calls.push(['answer', ...args]);
      return ok(undefined);
    },
    send: (...args) => {
      calls.push(['send', ...args]);
      return ok(undefined);
    },
    end: async (...args) => {
      calls.push(['end', ...args]);
      return ok(undefined);
    },
  };
  return { watches, received: received.watches, sent: sent.watches, calls, invitations, gateway };
};
