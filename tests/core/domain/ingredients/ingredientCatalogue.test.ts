import catalogue from '@/core/domain/ingredients/catalogue.json';
import { IngredientCatalogue } from '@/core/domain/ingredients/IngredientCatalogue';
import { AISLES } from '@/core/domain/ingredients/model';
import names from '@/ui/locales/ingredients.fr.json';

const compare = (a: string, b: string) => a.localeCompare(b);

describe('IngredientCatalogue', () => {
  it('a un nom français et un rayon connu pour chaque ingrédient, et rien de plus', () => {
    expect(Object.keys(names)).toEqual(catalogue.map(({ id }) => id));
    const aisles = new Set<string>(AISLES);
    expect(catalogue.filter(({ aisle }) => !aisles.has(aisle))).toEqual([]);
  });

  it('prend le nom de la première langue, sinon celui de la suivante', () => {
    const translated = new IngredientCatalogue([{ abricot: { name: 'apricot' } }, names], compare);
    expect(translated.named('abricot')?.name).toBe('apricot');
    expect(translated.named('ail')?.name).toBe('ail');
  });

  it('reconnaît un ingrédient dans toutes les langues, la première d’abord', () => {
    const translated = new IngredientCatalogue([{ 'raisins-secs': { name: 'raisin' } }, names], compare);
    expect(translated.find('abricots')?.id).toBe('abricot');
    expect(translated.find('raisin')?.id).toBe('raisins-secs');
  });
});
