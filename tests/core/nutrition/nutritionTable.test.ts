import { allIngredients } from '@/core/ingredients/catalogue';
import { NutritionTable } from '@/core/nutrition/NutritionTable';

describe('NutritionTable', () => {
  it('connaît les apports et la densité de toutes les farines', () => {
    const table = new NutritionTable();
    const flours = allIngredients().filter(({ id }) => id.startsWith('farine'));
    expect(flours.length).toBeGreaterThan(0);
    expect(flours.filter(({ id }) => !table.find(id)?.density)).toEqual([]);
  });
});
