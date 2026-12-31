import { IngredientFields } from '@/core/use-cases/recipe/form/IngredientFields';
import { IngredientText } from '@/core/use-cases/recipe/form/IngredientText';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

type Written = [quantity: string, unit: string | null, name: string];

const fieldsOf = ([quantity, unit, name]: Written) =>
  new IngredientFields({ quantity, unit, name }, kitchenLanguage);

describe('Quantité, unité et ingrédient séparés', () => {
  it.each<[string, Written]>([
    ['110 g polenta', ['110', 'g', 'polenta']],
    ['polenta 110g', ['110', 'g', 'polenta']],
    ['1/2 l de lait', ['1/2', 'l', 'lait']],
    ['2 c. à soupe de miel', ['2', 'cs', 'miel']],
    ['2 à 3 poires (mûres)', ['2 à 3', null, 'poires (mûres)']],
    ['sel', ['', null, 'sel']],
    ['110 g', ['110', 'g', '']],
    ['', ['', null, '']],
  ])('sépare « %s »', (text, [quantity, unit, name]) => {
    expect(new IngredientText(text, kitchenLanguage).fields).toEqual({ quantity, unit, name });
  });

  it.each<[string, Written, Written]>([
    ['range une quantité écrite avec le nom', ['', null, '110g de polenta'], ['110', 'g', 'polenta']],
    ['remplace l’ancienne quantité', ['50', 'cs', '110g polenta'], ['110', 'g', 'polenta']],
    ['remplace aussi par un nombre de pièces', ['50', 'g', '3 œufs'], ['3', null, 'œufs']],
    ['garde l’unité choisie avant le nombre', ['', 'g', '110 polenta'], ['110', 'g', 'polenta']],
    ['garde un nombre qui fait partie du nom', ['1', 'cs', '5 épices'], ['1', 'cs', '5 épices']],
    ['garde un nom du catalogue', ['', null, 'crème fraîche 5%'], ['', null, 'crème fraîche 5%']],
    ['ne touche pas à une saisie déjà rangée', ['110', 'g', 'polenta'], ['110', 'g', 'polenta']],
    ['range une unité écrite avec la quantité', ['110 g', null, 'polenta'], ['110', 'g', 'polenta']],
    ['préfère l’unité écrite à l’unité choisie', ['2 cs', 'g', 'miel'], ['2', 'cs', 'miel']],
    ['range une ligne écrite dans la quantité', ['110 g de polenta', null, ''], ['110', 'g', 'polenta']],
    ['laisse une quantité libre telle quelle', ['un peu', null, 'sel'], ['un peu', null, 'sel']],
  ])('%s', (_, written, [quantity, unit, name]) => {
    expect(fieldsOf(written).tidied).toEqual({ quantity, unit, name });
  });

  it.each<[string, Written, object]>([
    ['une fraction', ['1 1/2', 'l', 'lait'], { quantity: 1.5, quantityMax: null, unit: 'l', name: 'lait' }],
    ['une fourchette', ['2 à 3', null, 'poires'], { quantity: 2, quantityMax: 3, unit: null }],
    ['un nombre à virgule', ['0,5', 'l', 'lait'], { quantity: 0.5 }],
    ['une note', ['3', null, 'poires (mûres)'], { ingredientId: 'poire', name: 'poires', note: 'mûres' }],
    ['une unité inconnue', ['2', 'épi', 'maïs'], { quantity: 2, unit: 'épi', name: 'maïs' }],
    ['un nombre dans le nom', ['1', 'cs', '5 épices'], { quantity: 1, unit: 'cs', name: '5 épices' }],
    ['une unité pas encore rangée', ['110 g', null, 'polenta'], { quantity: 110, unit: 'g' }],
    ['« un » comme 1', ['un', null, 'œuf'], { quantity: 1, name: 'œuf' }],
    ['une quantité libre', ['un peu', null, 'sel'], { quantity: null, unit: null, name: 'un peu sel' }],
    ['un nom précédé de « de »', ['150', 'g', 'de farine'], { ingredientId: 'farine', name: 'farine' }],
    ['aucune quantité', ['', null, 'sel'], { quantity: null, unit: null, name: 'sel' }],
  ])('lit %s', (_, written, expected) => {
    expect(fieldsOf(written).ingredient).toMatchObject(expected);
  });

  it('ne lit rien d’une ligne vide, même avec une unité', () => {
    expect(fieldsOf([' ', 'g', ' ']).ingredient).toBeNull();
  });
});
