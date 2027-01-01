import { setup } from '@tests/support/kitchen';

describe('courses', () => {
  it('ajoute une recette avec les portions de la fiche, ou une seule', () => {
    const { shoppingUseCases, shopping } = setup();
    shoppingUseCases.select('cake', null);
    shoppingUseCases.select('libre', null);
    shoppingUseCases.select('cake', 4);
    expect(shopping.calls.map((call) => call[2])).toEqual([
      { recipeId: 'cake', servings: 6 },
      { recipeId: 'libre', servings: 1 },
      { recipeId: 'cake', servings: 4 },
    ]);
  });

  it('coche avec la quantité vue, et décoche', () => {
    const { shoppingUseCases, shopping } = setup();
    const item = { key: 'farine', signature: '100 g', checked: false };
    shoppingUseCases.toggle(item, 'jean');
    shoppingUseCases.toggle({ ...item, checked: true }, 'jean');
    expect(shopping.calls).toEqual([
      ['check', 'foyer', { key: 'farine', signature: '100 g', by: 'jean' }],
      ['uncheck', 'foyer', 'farine'],
    ]);
  });

  it('refuse un ajout vide et en crée un propre', () => {
    const { shoppingUseCases, shopping } = setup();
    expect(shoppingUseCases.addExtra('  ')).toMatchObject({ error: { code: 'extra-name-empty' } });
    shoppingUseCases.addExtra(' Papier   cuisson ');
    expect(shopping.calls).toEqual([
      ['addExtra', 'foyer', { id: 'n1', name: 'Papier cuisson', amounts: [] }],
    ]);
  });

  it('vide la liste à la fin des courses', () => {
    const { shoppingUseCases, shopping } = setup();
    shoppingUseCases.finish([]);
    expect(shopping.calls[0]).toMatchObject([
      'clear',
      'foyer',
      { selection: [{ recipeId: 'cake' }], extras: [{ id: 'a' }] },
      [],
    ]);
  });

  it('termine en gardant les articles manquants, sans toucher à la semaine', () => {
    const { shoppingUseCases, shopping, week } = setup();
    const missing = { id: 'farine', name: 'farine', amounts: [{ quantity: 200, unit: 'g' }] };
    shoppingUseCases.finish([missing]);
    expect(shopping.calls).toMatchObject([
      ['clear', 'foyer', { selection: [{ recipeId: 'cake' }], extras: [{ id: 'a' }] }, [missing]],
    ]);
    expect(week.calls).toEqual([]);
  });
});
