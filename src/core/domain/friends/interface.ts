import type { Recipe } from '@/core/domain/recipe/model';
import type { AppError, Result } from '@/core/shared/errors';

export type FriendInvitation = {
  token: string;
  householdId: string;
  householdName: string;
  email: string | null;
  expiresAt: string;
  usedBy: string | null;
};

export type NewFriendInvitation = Omit<FriendInvitation, 'usedBy'>;

export type SentRequest = { token: string; email: string; expiresAt: string };

export type SentRequestStatus = Pick<SentRequest, 'token' | 'email'> & { expired: boolean };

export type FriendRequestSources = {
  householdId: string;
  friends: Pick<Friend, 'id'>[];
  received: FriendInvitation[];
  sent: SentRequest[];
};

export type Friend = {
  id: string;
  name: string;
  recipes: Recipe[];
  awaiting: boolean;
  invitation: string;
};

export type SharedContents = Map<string, string>;

export type SharedChanges = Map<string, string | null>;

export type SharingHousehold = { id: string; name: string; contents: SharedContents };

export interface SharedRecipesInterface {
  readonly contents: SharedContents;
  readonly left: Recipe[];
  changesSince(before: SharedRecipesInterface): SharedChanges;
}

export interface FriendRequestsInterface {
  readonly received: FriendInvitation[];
  readonly sent: SentRequestStatus[];
}

export interface FriendGatewayInterface {
  watch(
    householdId: string,
    onChange: (friends: Friend[]) => void,
    onError: (error: AppError) => void,
  ): () => void;
  watchReceived(
    email: string,
    onChange: (received: FriendInvitation[]) => void,
    onError: (error: AppError) => void,
  ): () => void;
  watchSent(
    householdId: string,
    onChange: (sent: SentRequest[]) => void,
    onError: (error: AppError) => void,
  ): () => void;
  createInvitation(invitation: NewFriendInvitation): Promise<Result<void>>;
  readInvitation(token: string): Promise<Result<FriendInvitation | null>>;
  accept(invitation: FriendInvitation, household: SharingHousehold): Promise<Result<void>>;
  withdraw(householdId: string, token: string): Promise<Result<void>>;
  answer(friendId: string, household: SharingHousehold): Result<void>;
  send(friendId: string, householdId: string, changes: SharedChanges): Result<void>;
  end(householdId: string, friendId: string): Promise<Result<void>>;
  endAll(householdId: string): Promise<Result<void>>;
  forget(email: string): Promise<Result<void>>;
}
