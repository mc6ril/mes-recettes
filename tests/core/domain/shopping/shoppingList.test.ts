import { ingredient, line, recipe } from '@tests/support/fixtures';
import { buildShoppingList } from '@/core/domain/shopping/shoppingList';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

const cake = recipe({
  id: 'cake',
  title: 'Cake',
  servings: 6,
  ingredients: [
    line({ quantity: 150 }),
    line({ ingredientId: 'oeuf', name: 'œufs', quantity: 3, unit: null }),
    line({ ingredientId: 'sel', name: 'sel', quantity: null, unit: null }),
    line({ ingredientId: 'basilic', name: 'basilic', quantity: 0.25, unit: 'botte' }),
  ],
});
const tarte = recipe({
  id: 'tarte',
  title: 'Tarte',
  servings: 4,
  ingredients: [
    line({ quantity: 0.2, unit: 'kg' }),
    line({ ingredientId: 'oeuf', name: 'jaune d’œuf', quantity: 1, unit: null }),
    line({ ingredientId: 'basilic', name: 'basilic', quantity: 0.125, unit: 'botte' }),
  ],
});

const build = (overrides: Partial<Parameters<typeof buildShoppingList>[0]> = {}) =>
  buildShoppingList({
    language: kitchenLanguage,
    recipes: [cake, tarte],
    selection: [
      { recipeId: 'cake', servings: 6 },
      { recipeId: 'tarte', servings: 4 },
    ],
    extras: [],
    checks: [],
    ...overrides,
  });

const find = (list: ReturnType<typeof build>, key: string) =>
  [...list.aisles.flatMap(({ items }) => items), ...list.pantry].find((item) => item.key === key);

describe('buildShoppingList', () => {
  it('additionne un ingrédient commun, unités converties', () => {
    expect(find(build(), 'farine')?.amounts).toEqual([{ quantity: 350, unit: 'g' }]);
  });

  it('suit les portions choisies', () => {
    expect(find(build({ selection: [{ recipeId: 'cake', servings: 12 }] }), 'farine')?.amounts).toEqual([
      { quantity: 300, unit: 'g' },
    ]);
  });

  it('arrondit à l’achat ce qui se vend à la pièce et garde le détail par recette', () => {
    const basil = find(build(), 'basilic');
    expect(basil?.amounts).toEqual([{ quantity: 1, unit: 'botte' }]);
    expect(basil?.sources).toEqual([
      { recipeId: 'cake', title: 'Cake', amount: { quantity: 0.25, unit: 'botte' } },
      { recipeId: 'tarte', title: 'Tarte', amount: { quantity: 0.125, unit: 'botte' } },
    ]);
  });

  it('compte jaunes et œufs ensemble', () => {
    expect(find(build(), 'oeuf')?.amounts).toEqual([{ quantity: 4, unit: null }]);
  });

  it('additionne cuillères à soupe et à café', () => {
    const spoons = recipe({
      id: 'x',
      ingredients: [line({ quantity: 1, unit: 'cs' }), line({ quantity: 3, unit: 'cc' })],
    });
    const list = build({ recipes: [spoons], selection: [{ recipeId: 'x', servings: 2 }] });
    expect(find(list, 'farine')?.amounts).toEqual([{ quantity: 2, unit: 'cs' }]);
  });

  it('met les basiques à part et ne les compte pas dans l’avancement', () => {
    const list = build();
    expect(list.pantry.map(({ key }) => key)).toEqual(['sel']);
    expect(list.total).toBe(3);
  });

  it('range par rayon, dans l’ordre du magasin', () => {
    expect(build().aisles.map(({ id }) => id)).toEqual(['herbs', 'dairy', 'savoury']);
  });

  it('achète la variante, pas la recette d’origine', () => {
    const adapted = recipe({
      id: 'x',
      ingredients: [
        line({ variant: { kind: 'replace', by: [ingredient({ quantity: 40 })] } }),
        line({ ingredientId: 'miel', name: 'miel', variant: { kind: 'remove' } }),
      ],
    });
    const list = build({ recipes: [adapted], selection: [{ recipeId: 'x', servings: 2 }] });
    expect(find(list, 'farine')?.amounts).toEqual([{ quantity: 40, unit: 'g' }]);
    expect(list.total).toBe(1);
  });

  it('coche tant que la quantité n’a pas changé', () => {
    const checks = [{ key: 'farine', signature: '350 g', by: 'jean' }];
    expect(find(build({ checks }), 'farine')).toMatchObject({ checked: true, checkedBy: 'jean' });
    const more = build({ checks, selection: [{ recipeId: 'cake', servings: 12 }] });
    expect(find(more, 'farine')?.checked).toBe(false);
  });

  it('enregistre une coche sans mot, pour qu’elle vaille dans toutes les langues', () => {
    const spoons = recipe({ id: 'x', ingredients: [line({ quantity: 2, unit: 'cs' })] });
    const input = { recipes: [spoons], selection: [{ recipeId: 'x', servings: 2 }] };
    const signature = find(build(input), 'farine')?.signature ?? '';
    expect(signature).toBe('2 cs');
    const checks = [{ key: 'farine', signature, by: 'jean' }];
    expect(find(build({ ...input, checks }), 'farine')?.checked).toBe(true);
  });

  it('garde la coche quand la quantité à acheter ne change pas à l’arrondi près', () => {
    const third = recipe({ id: 'x', servings: 3, ingredients: [line({ quantity: 400 })] });
    const list = build({ recipes: [third], selection: [{ recipeId: 'x', servings: 1 }] });
    expect(find(list, 'farine')).toMatchObject({
      amounts: [{ quantity: 133, unit: 'g' }],
      signature: '133 g',
    });
  });

  it('arrondit une demi-décimale vers le haut', () => {
    const pinch = recipe({ id: 'x', servings: 1, ingredients: [line({ quantity: 0.15 })] });
    const list = build({ recipes: [pinch], selection: [{ recipeId: 'x', servings: 1 }] });
    expect(find(list, 'farine')?.amounts).toEqual([{ quantity: 0.2, unit: 'g' }]);
  });

  it('range un ajout à la main dans son rayon', () => {
    const list = build({
      selection: [],
      extras: [
        { id: '1', name: 'Courgettes' },
        { id: '2', name: 'Éponges' },
      ],
    });
    expect(list.aisles.map(({ id, items }) => [id, items.map((item) => item.name)])).toEqual([
      ['produce', ['Courgettes']],
      ['other', ['Éponges']],
    ]);
  });

  it('ignore une recette supprimée entre-temps', () => {
    expect(build({ selection: [{ recipeId: 'disparue', servings: 2 }] }).total).toBe(0);
  });
});
