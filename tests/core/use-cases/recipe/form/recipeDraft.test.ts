import { ingredient, line, recipe, row } from '@tests/support/fixtures';
import { emptyForm } from '@/core/use-cases/recipe/form/model';
import { RecipeDraft } from '@/core/use-cases/recipe/form/RecipeDraft';
import { toForm } from '@/core/use-cases/recipe/form/toForm';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

describe('RecipeDraft', () => {
  it('se lit sans titre ni étape, et saute les lignes vides', () => {
    const form = { ...emptyForm(kitchenLanguage.words), ingredients: [row('150 g farine'), row(' ')] };
    const { dish } = new RecipeDraft(form, null, kitchenLanguage);
    expect(dish).toMatchObject({ servings: 2, servingsUnit: 'personnes', nutrition: null });
    expect(dish.ingredients).toEqual([
      expect.objectContaining({ ingredientId: 'farine', quantity: 150, variant: null }),
    ]);
  });

  it('suit la variante en cours, et l’original tant qu’elle est incomplète', () => {
    const withVariant = (text: string) => ({
      ...emptyForm(kitchenLanguage.words),
      ingredients: [{ ...row('150 g farine'), variant: { kind: 'replace' as const, by: [row(text)] } }],
    });
    expect(
      new RecipeDraft(withVariant('50 g beurre'), null, kitchenLanguage).dish.ingredients[0]?.variant,
    ).toMatchObject({
      kind: 'replace',
      by: [{ ingredientId: 'beurre', quantity: 50 }],
    });
    expect(
      new RecipeDraft(withVariant('50 g perlimpinpin'), null, kitchenLanguage).dish.ingredients[0]?.variant,
    ).toBeNull();
  });

  it('oublie un nombre de portions illisible', () => {
    expect(
      new RecipeDraft({ ...emptyForm(kitchenLanguage.words), servings: 'deux' }, null, kitchenLanguage).dish
        .servings,
    ).toBeNull();
  });

  it('retrouve la recette enregistrée tant que rien n’a changé', () => {
    const saved = recipe({
      ingredients: [line({ variant: { kind: 'replace', by: [ingredient({ quantity: 40 })] } })],
      nutrition: { kcal: 1000, carbs: 100, protein: 50, fat: 40 },
    });
    const { category, servings, servingsUnit, ingredients, nutrition } = saved;
    expect(new RecipeDraft(toForm(saved, kitchenLanguage.reader), saved, kitchenLanguage).dish).toEqual({
      category,
      servings,
      servingsUnit,
      ingredients,
      nutrition,
    });
  });
});
