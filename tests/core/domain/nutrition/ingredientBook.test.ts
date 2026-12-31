import { IngredientBook } from '@/core/domain/nutrition/IngredientBook';
import type { NutritionTableInterface } from '@/core/domain/nutrition/interface';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

const table: NutritionTableInterface = {
  find: (id) => ({ id, ciqual: null, kcal: 1, protein: 0, carbs: 0, fat: 0, saturated: 0, fiber: 0 }),
};
const names = (text: string) =>
  new IngredientBook(table, kitchenLanguage.catalogue).search(text).map(({ name }) => name);

describe('IngredientBook', () => {
  it('donne tout le catalogue dans l’ordre alphabétique sans recherche', () => {
    const all = names(' ');
    expect(all).toEqual([...all].sort((a, b) => a.localeCompare(b, 'fr')));
    expect(all).toContain('œuf');
  });

  it('cherche par nom, puis par autre appellation', () => {
    expect(names('courg')).toEqual(['courge', 'courgette', 'graines de courge']);
    expect(names('maïzena')).toEqual(['fécule de maïs']);
    expect(names('perlimpinpin')).toEqual([]);
  });

  it('joint les apports de chaque ingrédient', () => {
    expect(new IngredientBook(table, kitchenLanguage.catalogue).search('courgette')[0]?.nutrition?.id).toBe(
      'courgette',
    );
  });
});
