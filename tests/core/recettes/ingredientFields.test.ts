import { IngredientFields } from '@/core/recettes/IngredientFields';
import { IngredientText } from '@/core/recettes/IngredientText';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

describe('Quantité et ingrédient séparés', () => {
  it.each([
    ['110 g polenta', { amount: '110 g', name: 'polenta' }],
    ['polenta 110g', { amount: '110 g', name: 'polenta' }],
    ['2 à 3 poires (mûres)', { amount: '2 à 3', name: 'poires (mûres)' }],
    ['sel', { amount: '', name: 'sel' }],
    ['110 g', { amount: '110 g', name: '' }],
    ['', { amount: '', name: '' }],
  ])('sépare « %s »', (text, fields) => {
    expect(new IngredientText(text, kitchenLanguage).fields).toEqual(fields);
  });

  it('réunit les deux champs', () => {
    expect(new IngredientFields({ amount: '110 g', name: 'polenta' }, kitchenLanguage).text).toBe(
      '110 g polenta',
    );
    expect(new IngredientFields({ amount: '', name: 'sel' }, kitchenLanguage).text).toBe('sel');
  });

  it.each([
    ['range une quantité écrite avec le nom', '', '110g de polenta', '110 g', 'polenta'],
    ['remplace l’ancienne quantité', '50 g', '110g polenta', '110 g', 'polenta'],
    ['remplace aussi par un nombre de pièces', '50 g', '3 œufs', '3', 'œufs'],
    ['garde un nombre qui fait partie du nom', '1 cs', '5 épices', '1 cs', '5 épices'],
    ['garde un nom du catalogue tel quel', '', 'crème fraîche épaisse 5%', '', 'crème fraîche épaisse 5%'],
    ['ne touche pas à une saisie déjà rangée', '110 g', 'polenta', '110 g', 'polenta'],
  ])('%s', (_, amount, name, tidyAmount, tidyName) => {
    expect(new IngredientFields({ amount, name }, kitchenLanguage).tidied).toEqual({
      amount: tidyAmount,
      name: tidyName,
    });
  });
});
