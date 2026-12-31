import { IngredientText } from '@/core/use-cases/recipe/form/IngredientText';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

describe('IngredientText', () => {
  it('propose des lignes complètes, quantité comprise', () => {
    expect(new IngredientText('150 g de courg', kitchenLanguage).suggestions[0]).toBe('150 g de courge');
  });

  it('ne propose rien tant qu’aucun nom n’est écrit', () => {
    expect(new IngredientText('150 g', kitchenLanguage).suggestions).toEqual([]);
    expect(new IngredientText('', kitchenLanguage).suggestions).toEqual([]);
  });

  it('dit si l’ingrédient est dans le catalogue', () => {
    expect(new IngredientText('2 œufs', kitchenLanguage).known).toBe(true);
    expect(new IngredientText('3 kumquats confits', kitchenLanguage).known).toBe(false);
  });
});
