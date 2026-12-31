import { recipe } from '@tests/support/fixtures';
import { HighProtein } from '@/core/domain/nutrition/HighProtein';
import type { Nutrition } from '@/core/domain/recipe/model';

const highProtein = new HighProtein({ find: () => null });
const matches = (nutrition: Nutrition | null, servings: number | null = 1) =>
  highProtein.matches(recipe({ nutrition, servings }));

describe('HighProtein', () => {
  it('demande 25 g et 25 % des calories par portion', () => {
    expect(matches({ kcal: 400, protein: 25, carbs: 75, fat: 0 })).toBe(true);
    expect(matches({ kcal: 400, protein: 24, carbs: 60, fat: 0 })).toBe(false);
    expect(matches({ kcal: 480, protein: 28, carbs: 92, fat: 0 })).toBe(false);
  });

  it('compte par portion, pas pour toute la recette', () => {
    expect(matches({ kcal: 400, protein: 40, carbs: 60, fat: 0 }, 2)).toBe(false);
  });

  it('écarte une recette sans portion ou sans apports connus', () => {
    expect(matches({ kcal: 400, protein: 40, carbs: 60, fat: 0 }, null)).toBe(false);
    expect(matches(null)).toBe(false);
  });
});
