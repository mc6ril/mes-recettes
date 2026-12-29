import { findIngredient, searchIngredients } from '@/core/ingredients/catalogue';
import { ingredientToText, parseIngredientLine } from '@/core/recettes/parseIngredient';
import { ingredient } from '../../support/fixtures';

describe('findIngredient', () => {
  it.each([
    ['Œufs', 'oeuf'],
    ['pommes de terre', 'pomme-de-terre'],
    ['tomates fraîches', 'tomate'],
    ['jaune d’œuf', 'oeuf'],
    ['crème fraîche fluide', 'creme-fraiche-fluide'],
    ['crème liquide entière', 'creme-fraiche-fluide'],
    ['crème fraîche fluide 15 %', 'creme-fraiche-fluide-15'],
    ['crème fraîche fluide légère', 'creme-fraiche-fluide-15'],
    ['crème liquide 5%', 'creme-fraiche-fluide-5'],
    ['crème fraîche épaisse', 'creme-fraiche-epaisse'],
    ['crème fraîche épaisse légère', 'creme-fraiche-epaisse-15'],
    ['crème fraîche 15%', 'creme-fraiche-epaisse-15'],
    ['crème fraîche épaisse 5 %', 'creme-fraiche-epaisse-5'],
    ['riz', 'riz'],
    ['riz basmati', 'riz-basmati'],
    ['pâtes', 'pates'],
    ['semoule', 'semoule-fine'],
    ['brocolis', 'brocoli'],
    ['chou fleur', 'chou-fleur'],
    ['petits pois', 'petits-pois'],
    ['thon en boîte', 'thon-en-boite'],
    ['cassonade', 'sucre-roux'],
    ['steak haché', 'boeuf-hache'],
    ['dos de cabillaud', 'filet-de-cabillaud'],
    ['gigot d’agneau', 'gigot-d-agneau'],
    ['vin rouge', 'vin-rouge'],
    ['farine de blé', 'farine'],
    ['farine complète', 'farine-complete'],
    ['farine intégrale', 'farine-integrale'],
    ['farine intégrale complète', 'farine-integrale'],
    ['farine semi-intégrale', 'farine-semi-complete'],
    ['farine bise', 'farine-t80'],
    ['farine de blé noir', 'farine-de-sarrasin'],
    ['farine de kamut', 'farine-de-khorasan'],
    ['farine d’épeautre', 'farine-d-epeautre-integrale'],
    ['farine d’engrain', 'farine-de-petit-epeautre'],
  ])('reconnaît « %s »', (name, id) => {
    expect(findIngredient(name)?.id).toBe(id);
  });

  it('ne devine pas un ingrédient inconnu', () => {
    expect(findIngredient('poudre de perlimpinpin')).toBeNull();
  });

  it('propose ce qui commence par la saisie avant le reste', () => {
    expect(searchIngredients('courg', 3).map(({ name }) => name)).toEqual([
      'courge',
      'courgette',
      'graines de courge',
    ]);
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
    ['110g polenta', 110, 'g', 'polenta'],
    ['110g de polenta', 110, 'g', 'polenta'],
    ['110 g. polenta', 110, 'g', 'polenta'],
    ['polenta 110g', 110, 'g', 'polenta'],
    ['Polenta : 110 grammes', 110, 'g', 'polenta'],
    ['ail, 1 gousse', 1, 'gousse', 'ail'],
    ['œufs 2', 2, null, 'oeuf'],
    ['un oignon', 1, null, 'oignon'],
    ['une pincée de sel', 1, 'pincée', 'sel'],
    ['1 c. à soupe de miel', 1, 'cs', 'miel'],
    ['1 c. à café de miel', 1, 'cc', 'miel'],
    ['20 cl crème liquide', 20, 'cl', 'creme-fraiche-fluide'],
    ['farine T55', null, null, 'farine'],
    ['crème fraîche fluide 15% 25cl', 25, 'cl', 'creme-fraiche-fluide-15'],
    ['crème fraîche épaisse 5%', null, null, 'creme-fraiche-epaisse-5'],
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

  it('lit une fourchette et une précision en fin de ligne', () => {
    expect(parseIngredientLine('poires 2 à 3 (bien mûres)')).toMatchObject({
      quantity: 2,
      quantityMax: 3,
      note: 'bien mûres',
      ingredientId: 'poire',
    });
  });

  it('ne prend pas pour une quantité le numéro d’un nom inconnu', () => {
    expect(parseIngredientLine('biscuits numéro 5')).toMatchObject({
      name: 'biscuits numéro 5',
      quantity: null,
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
