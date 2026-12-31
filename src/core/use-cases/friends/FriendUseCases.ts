import type { AuthUser } from '@/core/domain/auth/model';
import { validateEmail } from '@/core/domain/auth/validation';
import { FriendRequests } from '@/core/domain/friends/FriendRequests';
import type {
  Friend,
  FriendGatewayInterface,
  FriendInvitation,
  SharedRecipesInterface,
} from '@/core/domain/friends/interface';
import { SharedRecipes } from '@/core/domain/friends/SharedRecipes';
import { InvitationPeriod } from '@/core/domain/household/InvitationPeriod';
import type { RecipeCollection } from '@/core/domain/recipe-book/interface';
import { fail, ok, type Result } from '@/core/shared/errors';
import type { ObservableKitchenInterface } from '@/core/store/interface';
import type { KitchenState } from '@/core/store/KitchenStore';
import type { FriendUseCasesInterface, KitchenChange } from './interface';

const MAX_FRIENDS = 20;

type FriendPorts = {
  store: ObservableKitchenInterface;
  friends: FriendGatewayInterface;
  newToken: () => string;
  now: () => Date;
  currentUser: () => AuthUser | null;
};

export class FriendUseCases implements FriendUseCasesInterface {
  readonly #ports: FriendPorts;
  readonly #sent = new Map<string, SharedRecipesInterface>();
  #seen: Pick<KitchenState, 'recipes' | 'friends'> | null = null;

  constructor(ports: FriendPorts) {
    this.#ports = ports;
  }

  follow(): () => void {
    return this.#ports.store.subscribe(() => this.#complete());
  }

  invite(): Promise<Result<string>> {
    return this.#create(null);
  }

  async request(text: string): Promise<Result<string>> {
    const valid = validateEmail(text);
    if (!valid.ok) {
      return valid;
    }
    const email = valid.value;
    if (email === this.#ports.currentUser()?.email?.toLowerCase()) {
      return fail('friend-own-email');
    }
    const { household, friends, received, sent } = this.#ports.store.getSnapshot();
    if (!household) {
      return fail('household-not-ready');
    }
    const requests = new FriendRequests(
      { householdId: household.id, friends, received, sent },
      this.#ports.now(),
    );
    const previous = requests.sent.filter((request) => request.email === email);
    if (previous.some(({ expired }) => !expired)) {
      return fail('friend-already-asked');
    }
    for (const { token } of previous) {
      const withdrawn = await this.#ports.friends.withdraw(household.id, token);
      if (!withdrawn.ok) {
        return withdrawn;
      }
    }
    const created = await this.#create(email);
    return created.ok ? ok(email) : created;
  }

  async cancel(token: string): Promise<Result<void>> {
    const { household } = this.#ports.store.getSnapshot();
    return household ? this.#ports.friends.withdraw(household.id, token) : fail('household-not-ready');
  }

  async decline(token: string): Promise<Result<void>> {
    const { received } = this.#ports.store.getSnapshot();
    const invitation = received.find((request) => request.token === token);
    return invitation
      ? this.#ports.friends.withdraw(invitation.householdId, token)
      : fail('invitation-not-found');
  }

  async #create(email: string | null): Promise<Result<string>> {
    const { household, friends } = this.#ports.store.getSnapshot();
    if (!household) {
      return fail('household-not-ready');
    }
    if (friends.length >= MAX_FRIENDS) {
      return fail('friends-full');
    }
    const token = this.#ports.newToken();
    const created = await this.#ports.friends.createInvitation({
      token,
      householdId: household.id,
      householdName: household.name,
      email,
      expiresAt: new InvitationPeriod(this.#ports.now()).expiresAt,
    });
    return created.ok ? ok(token) : created;
  }

  async open(token: string): Promise<Result<FriendInvitation>> {
    const read = await this.#ports.friends.readInvitation(token);
    if (!read.ok) {
      return read;
    }
    const invitation = read.value;
    if (!invitation) {
      return fail('invitation-not-found');
    }
    const { household, friends } = this.#ports.store.getSnapshot();
    if (invitation.householdId === household?.id) {
      return fail('friend-own-household');
    }
    if (friends.some(({ id }) => id === invitation.householdId)) {
      return fail('friend-already');
    }
    if (friends.length >= MAX_FRIENDS) {
      return fail('friends-full');
    }
    return new InvitationPeriod(this.#ports.now()).refusal(invitation) ?? ok(invitation);
  }

  async accept(token: string): Promise<Result<void>> {
    if (this.#ports.store.getSnapshot().status !== 'ready') {
      return fail('household-not-ready');
    }
    const opened = await this.open(token);
    if (!opened.ok) {
      return opened;
    }
    const kitchen = this.#ports.store.getSnapshot();
    if (!kitchen.household) {
      return fail('household-not-ready');
    }
    const { id, name } = kitchen.household;
    const shared = new SharedRecipes(kitchen);
    this.#sent.set(token, shared);
    return this.#ports.friends.accept(opened.value, { id, name, contents: shared.contents });
  }

  share(before: RecipeCollection, change: KitchenChange): number {
    const { household, friends } = this.#ports.store.getSnapshot();
    if (!household || friends.length === 0) {
      return 0;
    }
    const known = new SharedRecipes(before);
    const shared = new SharedRecipes(this.#after(before, change));
    friends.forEach((friend) => this.#send(household.id, friend, known, shared));
    const left = new Set(shared.left.map(({ id }) => id));
    return (change.saved ?? []).filter(({ id }) => left.has(id)).length;
  }

  end(friendId: string): Promise<Result<void>> {
    const { household } = this.#ports.store.getSnapshot();
    return household
      ? this.#ports.friends.end(household.id, friendId)
      : Promise.resolve(fail('household-not-ready'));
  }

  #complete(): void {
    const kitchen = this.#ports.store.getSnapshot();
    const { status, household, friends, recipes } = kitchen;
    if (status !== 'ready' || !household) {
      return;
    }
    if (this.#seen?.recipes === recipes && this.#seen.friends === friends) {
      return;
    }
    this.#seen = { recipes, friends };
    const answered = friends.filter(({ invitation }) => this.#sent.has(invitation));
    const waiting = friends.filter(({ awaiting, invitation }) => awaiting && !this.#sent.has(invitation));
    if (answered.length + waiting.length === 0) {
      return;
    }
    const shared = new SharedRecipes(kitchen);
    answered.forEach((friend) => this.#send(household.id, friend, shared, shared));
    waiting.forEach(({ id, invitation }) => {
      this.#sent.set(invitation, shared);
      this.#ports.friends.answer(id, {
        id: household.id,
        name: household.name,
        contents: shared.contents,
      });
    });
  }

  #send(
    householdId: string,
    { id, invitation }: Friend,
    known: SharedRecipesInterface,
    shared: SharedRecipesInterface,
  ): void {
    const sent = this.#sent.get(invitation);
    const changes = shared.changesSince(sent ?? known);
    if (sent) {
      this.#sent.set(invitation, shared);
    }
    if (changes.size > 0) {
      this.#ports.friends.send(id, householdId, changes);
    }
  }

  #after(
    before: RecipeCollection,
    { saved = [], removedIds = [], base = before.base }: KitchenChange,
  ): RecipeCollection {
    const savedIds = saved.map(({ id }) => id);
    const replaced = new Set([...savedIds, ...removedIds]);
    return {
      ...before,
      base,
      recipes: [...before.recipes.filter(({ id }) => !replaced.has(id)), ...saved],
      ownIds: [...before.ownIds.filter((id) => !replaced.has(id)), ...savedIds],
    };
  }
}
