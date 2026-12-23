/** Personnes qui partagent les recettes et les courses. */
export type Household = {
  id: string;
  name: string;
  ownerId: string;
  memberIds: string[];
  memberNames: Record<string, string>;
};

export type Member = { id: string; name: string };

export type Invitation = {
  token: string;
  householdId: string;
  householdName: string;
  invitedBy: string;
  expiresAt: string;
  usedBy: string | null;
};

export type NewInvitation = Omit<Invitation, 'usedBy'>;

export const membersOf = ({ memberIds, memberNames }: Household): Member[] =>
  memberIds.map((id) => ({ id, name: memberNames[id] ?? 'Membre' }));
