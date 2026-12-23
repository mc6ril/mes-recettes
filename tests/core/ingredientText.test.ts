import { IngredientText } from '@/core/recettes/IngredientText';

describe('IngredientText', () => {
  it('propose des lignes complètes, quantité comprise', () => {
    expect(new IngredientText('150 g de courg').suggestions[0]).toBe('150 g de courgette');
  });

  it('ne propose rien tant qu’aucun nom n’est écrit', () => {
    expect(new IngredientText('150 g').suggestions).toEqual([]);
    expect(new IngredientText('').suggestions).toEqual([]);
  });

  it('dit si l’ingrédient est dans le catalogue', () => {
    expect(new IngredientText('2 œufs').known).toBe(true);
    expect(new IngredientText('3 kumquats confits').known).toBe(false);
  });
});
