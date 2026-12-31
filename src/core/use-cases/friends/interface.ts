import type { FriendInvitation } from '@/core/domain/friends/interface';
import type { Recipe } from '@/core/domain/recipe/model';
import type { RecipeCollection } from '@/core/domain/recipe-book/interface';
import type { Result } from '@/core/shared/errors';

export type KitchenChange = {
  saved?: Recipe[];
  removedIds?: string[];
  base?: Recipe[];
};

export interface FriendUseCasesInterface {
  follow(): () => void;
  invite(): Promise<Result<string>>;
  request(email: string): Promise<Result<string>>;
  cancel(token: string): Promise<Result<void>>;
  decline(token: string): Promise<Result<void>>;
  open(token: string): Promise<Result<FriendInvitation>>;
  accept(token: string): Promise<Result<void>>;
  share(before: RecipeCollection, change: KitchenChange): number;
  end(friendId: string): Promise<Result<void>>;
}
