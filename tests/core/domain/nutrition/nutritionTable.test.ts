import { NutritionTable } from '@/core/domain/nutrition/NutritionTable';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

describe('NutritionTable', () => {
  it('connaît les apports et la densité de toutes les farines', () => {
    const table = new NutritionTable();
    const flours = kitchenLanguage.catalogue.all.filter(({ id }) => id.startsWith('farine'));
    expect(flours.length).toBeGreaterThan(0);
    expect(flours.filter(({ id }) => !table.find(id)?.density)).toEqual([]);
  });

  it('connaît les apports de chaque ingrédient du catalogue, sauf le parfum au choix', () => {
    const table = new NutritionTable();
    const unknown = kitchenLanguage.catalogue.all.filter(({ id }) => !table.find(id));
    expect(unknown.map(({ id }) => id)).toEqual(['parfum-au-choix']);
  });
});
