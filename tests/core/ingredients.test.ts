import { findIngredient, searchIngredients } from '@/core/ingredients/catalogue';
import { ingredientToText, parseIngredientLine } from '@/core/recettes/parseIngredient';
import { ingredient } from '../support/fixtures';

describe('findIngredient', () => {
  it.each([
    ['Œufs', 'oeuf'],
    ['pommes de terre', 'pomme-de-terre'],
    ['tomates fraîches', 'tomate'],
    ['jaune d’œuf', 'oeuf'],
  ])('reconnaît « %s »', (name, id) => {
    expect(findIngredient(name)?.id).toBe(id);
  });

  it('ne devine pas un ingrédient inconnu', () => {
    expect(findIngredient('poudre de perlimpinpin')).toBeNull();
  });

  it('propose ce qui commence par la saisie avant le reste', () => {
    expect(searchIngredients('cour', 3)[0]?.name).toBe('courgette');
  });
});

describe('parseIngredientLine', () => {
  it.each([
    ['150 g farine', 150, 'g', 'farine'],
    ['150g de farine', 150, 'g', 'farine'],
    ["1/8 botte d'aneth", 0.125, 'botte', 'aneth'],
    ['½ gousse d’ail', 0.5, 'gousse', 'ail'],
    ['1,5 cl huile d’olive', 1.5, 'cl', 'huile-d-olive'],
    ['2 c. à s. de miel', 2, 'cs', 'miel'],
    ['1 œuf', 1, null, 'oeuf'],
    ['Sel', null, null, 'sel'],
    ['1 1/2 citron', 1.5, null, 'citron'],
  ])('lit « %s »', (text, quantity, unit, id) => {
    expect(parseIngredientLine(text)).toMatchObject({ quantity, unit, ingredientId: id });
  });

  it('lit une fourchette et une précision', () => {
    expect(parseIngredientLine('2 à 3 poires (bien mûres)')).toMatchObject({
      quantity: 2,
      quantityMax: 3,
      note: 'bien mûres',
      ingredientId: 'poire',
    });
  });

  it('garde un ingrédient inconnu avec un identifiant lisible', () => {
    expect(parseIngredientLine('3 kumquats confits')).toMatchObject({
      name: 'kumquats confits',
      ingredientId: 'kumquats-confits',
    });
  });

  it('ignore une ligne vide', () => {
    expect(parseIngredientLine('  ')).toBeNull();
  });

  it('se relit sans perte', () => {
    const original = ingredient({
      name: 'pâte de tahin',
      ingredientId: 'pate-de-tahin',
      quantity: 0.5,
      unit: 'cs',
    });
    expect(parseIngredientLine(ingredientToText(original))).toEqual(original);
  });
});
