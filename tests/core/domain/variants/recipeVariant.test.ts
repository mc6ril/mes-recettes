import { ingredient, line, recipe } from '@tests/support/fixtures';
import { RecipeVariant } from '@/core/domain/variants/RecipeVariant';

const beurre = line({ ingredientId: 'beurre', name: 'beurre', quantity: 15 });
const lessButter = ingredient({ ingredientId: 'beurre', name: 'beurre', quantity: 5 });
const oil = ingredient({ ingredientId: 'huile-d-olive', name: 'huile d’olive', quantity: 1, unit: 'cs' });
const almond = ingredient({ ingredientId: 'puree-d-amandes', name: 'purée d’amandes', quantity: 20 });

const variantOf = (...ingredients: ReturnType<typeof line>[]) => new RecipeVariant(recipe({ ingredients }));

describe('used', () => {
  it('garde un ingrédient sans variante', () => {
    expect(variantOf(beurre).used).toEqual([beurre]);
  });

  it('prend les remplaçants à la place de l’original, dans le même groupe', () => {
    const replaced = line({ ...beurre, group: 'Pâte', variant: { kind: 'replace', by: [oil, almond] } });
    expect(variantOf(replaced).used).toEqual([
      { ...oil, group: 'Pâte', variant: null },
      { ...almond, group: 'Pâte', variant: null },
    ]);
  });

  it('écarte un ingrédient retiré et compte un ingrédient ajouté', () => {
    const removed = line({ ...beurre, variant: { kind: 'remove' } });
    const added = line({ variant: { kind: 'add' } });
    expect(variantOf(removed, added).used).toEqual([{ ...added, variant: null }]);
  });

  it('garde l’original tant que la variante est à préciser', () => {
    const unclear = line({ ...beurre, variant: { kind: 'unclear', text: 'à limiter' } });
    expect(variantOf(unclear).used).toEqual([beurre]);
  });
});

describe('rows', () => {
  it('garde une seule ligne quand seule la quantité change', () => {
    const changed = line({ ...beurre, variant: { kind: 'replace', by: [lessButter] } });
    expect(variantOf(changed).rows).toEqual([
      { kind: 'changed', line: { ...lessButter, group: null, variant: null }, original: changed },
    ]);
  });

  it('barre l’original puis liste ses remplaçants', () => {
    const replaced = line({ ...beurre, variant: { kind: 'replace', by: [oil, almond] } });
    expect(variantOf(replaced).rows.map(({ kind, line: { name } }) => [kind, name])).toEqual([
      ['replaced', 'beurre'],
      ['new', 'huile d’olive'],
      ['new', 'purée d’amandes'],
    ]);
  });

  it('distingue retiré, ajouté, à préciser et inchangé', () => {
    const rows = variantOf(
      line({ variant: { kind: 'remove' } }),
      line({ variant: { kind: 'add' } }),
      line({ variant: { kind: 'unclear', text: 'complète' } }),
      line(),
    ).rows;
    expect(rows.map(({ kind }) => kind)).toEqual(['removed', 'new', 'unclear', 'plain']);
  });
});
