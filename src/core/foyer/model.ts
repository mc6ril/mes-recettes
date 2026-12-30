/** Personnes qui partagent les recettes et les courses. */
export type Household = {
  id: string;
  name: string;
  ownerId: string;
  memberIds: string[];
  memberNames: Record<string, string>;
};

export type Member = { id: string; name: string };

/** Membre lu dans un foyer ; `name` manque si le foyer ne l'a pas enregistré. */
export type KnownMember = { id: string; name: string | null };

export type Invitation = {
  token: string;
  householdId: string;
  householdName: string;
  invitedBy: string;
  expiresAt: string;
  usedBy: string | null;
};

export type NewInvitation = Omit<Invitation, 'usedBy'>;

export const membersOf = ({ memberIds, memberNames }: Household): KnownMember[] =>
  memberIds.map((id) => ({ id, name: memberNames[id] ?? null }));
