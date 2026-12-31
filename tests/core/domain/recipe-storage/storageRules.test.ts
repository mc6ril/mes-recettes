import { ingredient, line, recipe } from '@tests/support/fixtures';
import { StorageRules } from '@/core/domain/recipe-storage/StorageRules';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

const rules = new StorageRules(kitchenLanguage.catalogue);

describe('règles de lecture et d’enregistrement', () => {
  it('relie chaque ingrédient à l’entrée du catalogue qui porte son nom, variante comprise', () => {
    const light = { ingredientId: 'creme-fraiche-fluide', name: 'crème fraîche fluide 15%' };
    const linked = { ...light, ingredientId: 'creme-fraiche-fluide-15' };
    const stored = recipe({
      ingredients: [line(light), line({ variant: { kind: 'replace', by: [ingredient(light)] } })],
    });
    expect(rules.link(stored).ingredients).toEqual([
      line(linked),
      line({ variant: { kind: 'replace', by: [ingredient(linked)] } }),
    ]);
  });

  it('garde un ingrédient absent du catalogue', () => {
    const stored = recipe({ ingredients: [line({ ingredientId: 'kumquat', name: 'kumquats' })] });
    expect(rules.link(stored)).toEqual(stored);
  });

  it('ne laisse sortir ni les notes ni la variante d’un foyer', () => {
    const noted = recipe({ freeNote: 'À nous', ingredients: [line({ variant: { kind: 'remove' } })] });
    expect(rules.publishable(noted)).toEqual(recipe());
    expect(rules.split(noted)).toMatchObject({
      content: { id: 'recette' },
      notebook: { freeNote: 'À nous' },
    });
  });
});
