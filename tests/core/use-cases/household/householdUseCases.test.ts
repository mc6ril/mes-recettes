import { setup } from '@tests/support/kitchen';

describe('foyer', () => {
  it('se crée avec son propriétaire', async () => {
    const { householdUseCases, households } = setup(false);
    expect(await householdUseCases.create(' Chez nous ')).toMatchObject({ ok: true });
    expect(households.calls[0]).toEqual([
      'create',
      { id: 'h1', name: 'Chez nous', ownerId: 'jean', memberIds: ['jean'], memberNames: { jean: 'Jean' } },
    ]);
  });

  it('invite pour sept jours', async () => {
    const { householdUseCases, households } = setup();
    expect(await householdUseCases.invite()).toEqual({ ok: true, value: 'jeton' });
    expect(households.calls[0]).toMatchObject([
      'createInvitation',
      { token: 'jeton', householdId: 'foyer', expiresAt: new Date(2026, 11, 30, 12).toISOString() },
    ]);
  });

  const invitation = {
    token: 'jeton',
    householdId: 'autre',
    householdName: 'Chez eux',
    invitedBy: 'paul',
    expiresAt: '2026-12-30T00:00:00.000Z',
    usedBy: null,
  };

  it.each([
    [null, 'invitation-not-found'],
    [{ ...invitation, expiresAt: '2026-12-01T00:00:00.000Z' }, 'invitation-expired'],
    [{ ...invitation, usedBy: 'luc' }, 'invitation-used'],
    [{ ...invitation, householdId: 'foyer' }, 'invitation-already-member'],
  ])('refuse un lien inutilisable', async (stored, code) => {
    const { householdUseCases, households } = setup();
    if (stored) {
      households.invitations.set('jeton', stored);
    }
    expect(await householdUseCases.openInvitation('jeton')).toMatchObject({ ok: false, error: { code } });
  });

  it('accepte une invitation valable', async () => {
    const { householdUseCases, households } = setup(false);
    households.invitations.set('jeton', invitation);
    expect(await householdUseCases.accept('jeton')).toMatchObject({ ok: true });
    expect(households.calls[0]).toEqual(['acceptInvitation', invitation, { id: 'jean', name: 'Jean' }]);
  });
});
