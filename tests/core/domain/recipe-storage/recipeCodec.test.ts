import { ingredient, line, recipe } from '@tests/support/fixtures';
import type { StoredRecipe } from '@/core/domain/recipe-storage/interface';
import { RecipeCodec } from '@/core/domain/recipe-storage/RecipeCodec';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

const codec = new RecipeCodec(kitchenLanguage);

describe('RecipeCodec', () => {
  it('relit ce qu’il a séparé', () => {
    const noted = recipe({ freeNote: 'Moins de sel', cookedOn: ['2026-12-24'], batchCooking: true });
    const { content, notebook } = codec.split(noted);
    expect(content).not.toHaveProperty('freeNote');
    expect(codec.read({ ...content, ...notebook })).toEqual(noted);
  });

  it('ouvre une recette enregistrée par une ancienne version', () => {
    const { history, batchCooking, keepPrivate, copiedFrom, ...rest } = recipe();
    const { variant, ...old } = line();
    const stored: StoredRecipe = {
      ...rest,
      ingredients: [{ ...old, adaptation: { kind: 'replace', text: '40 g' } }],
    };
    expect(codec.read(stored)).toEqual(
      recipe({ ingredients: [line({ variant: { kind: 'replace', by: [ingredient({ quantity: 40 })] } })] }),
    );
  });

  it('ne garde d’une recette reçue que ce qui se partage, et ignore l’illisible', () => {
    const received = { a: JSON.stringify(recipe({ id: 'a', freeNote: 'x' })), b: '{' };
    expect(codec.readShared(received)).toEqual([recipe({ id: 'a' })]);
  });
});
