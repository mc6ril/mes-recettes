import { ingredient, line, recipe } from '@tests/support/fixtures';
import catalogue from '@/core/domain/ingredients/catalogue.json';
import { IngredientWeight } from '@/core/domain/nutrition/IngredientWeight';
import type { IngredientNutrition, NutritionTableInterface } from '@/core/domain/nutrition/interface';
import { NutritionTable } from '@/core/domain/nutrition/NutritionTable';
import { RecipeNutrition } from '@/core/domain/nutrition/RecipeNutrition';
import type { Recipe } from '@/core/domain/recipe/model';

const flour: IngredientNutrition = {
  id: 'farine',
  ciqual: null,
  kcal: 350,
  protein: 10,
  carbs: 70,
  fat: 1,
  saturated: 0,
  fiber: 0,
  density: 0.5,
};
const oil: IngredientNutrition = {
  id: 'huile-d-olive',
  ciqual: null,
  kcal: 900,
  protein: 0,
  carbs: 0,
  fat: 100,
  saturated: 0,
  fiber: 0,
  density: 0.9,
  dose: 5,
};
const egg: IngredientNutrition = {
  id: 'oeuf',
  ciqual: null,
  kcal: 140,
  protein: 12,
  carbs: 0,
  fat: 10,
  saturated: 0,
  fiber: 0,
  units: { pièce: 50, boîte: 300 },
};
const salt: IngredientNutrition = {
  id: 'sel',
  ciqual: null,
  kcal: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  saturated: 0,
  fiber: 0,
  dose: 1,
};

const leek: IngredientNutrition = {
  id: 'poireau',
  ciqual: null,
  kcal: 30,
  protein: 1,
  carbs: 5,
  fat: 0,
  saturated: 0,
  fiber: 3,
  produce: true,
};
const butter: IngredientNutrition = {
  id: 'beurre',
  ciqual: null,
  kcal: 750,
  protein: 1,
  carbs: 1,
  fat: 82,
  saturated: 55,
  fiber: 0,
};

const records = new Map([flour, oil, egg, salt, leek, butter].map((record) => [record.id, record]));
const table: NutritionTableInterface = { find: (id) => records.get(id) ?? null };

const summaryOf = (overrides: Partial<Recipe>) => new RecipeNutrition(recipe(overrides), table).summary;
const unknown = line({ ingredientId: 'kumquat', name: 'kumquat' });
const freeOil = line({ ingredientId: 'huile-d-olive', name: 'huile d’olive', quantity: null, unit: null });
const freeSalt = line({ ingredientId: 'sel', name: 'sel', quantity: null, unit: null });

describe('IngredientWeight', () => {
  it.each([
    ['g', 100, flour, 100],
    ['kg', 0.2, flour, 200],
    ['cs', 2, flour, 15],
    ['cc', 1, oil, 4.5],
    ['cl', 10, oil, 90],
    ['ml', 10, oil, 9],
    ['l', 1, oil, 900],
    [null, 3, egg, 150],
    ['boîte', 1, egg, 300],
  ])('convertit une quantité en « %s »', (unit, quantity, record, grams) => {
    expect(new IngredientWeight(ingredient({ unit, quantity }), record, 2).grams).toBeCloseTo(grams);
  });

  it('prend le milieu d’une fourchette', () => {
    const range = ingredient({ quantity: 100, quantityMax: 200 });
    expect(new IngredientWeight(range, flour, 2).grams).toBe(150);
  });

  it('prend la dose par portion sans quantité', () => {
    expect(new IngredientWeight(ingredient({ quantity: null, unit: null }), oil, 4).grams).toBe(20);
  });

  it('ne devine pas un poids inconnu', () => {
    expect(new IngredientWeight(ingredient({ unit: 'botte' }), flour, 2).grams).toBeNull();
    expect(new IngredientWeight(ingredient({ unit: 'cs' }), egg, 2).grams).toBeNull();
    expect(new IngredientWeight(ingredient({ quantity: null }), flour, 2).grams).toBeNull();
  });
});

describe('RecipeNutrition', () => {
  it('ramène les apports à une portion et répartit les calories', () => {
    expect(summaryOf({ servings: 2, ingredients: [line({ quantity: 200 })] })).toEqual({
      status: 'ready',
      source: 'computed',
      scope: 'serving',
      kcal: 350,
      grams: { protein: 10, carbs: 70, fat: 1 },
      shares: { protein: 12, carbs: 85, fat: 3 },
      estimated: [],
      missing: [],
      unclear: [],
      benchmarks: expect.any(Array),
    });
  });

  it('compte la variante, pas l’original', () => {
    const lighter = line({
      quantity: 200,
      variant: { kind: 'replace', by: [ingredient({ quantity: 100 })] },
    });
    expect(summaryOf({ servings: 1, ingredients: [lighter] })).toMatchObject({ kcal: 350 });
  });

  it('annonce les doses estimées qui comptent, pas le sel', () => {
    expect(summaryOf({ ingredients: [line(), freeOil, freeSalt] })).toMatchObject({
      estimated: ['huile d’olive'],
      missing: [],
    });
  });

  it('annonce les ingrédients non comptés et les variantes à préciser', () => {
    const unclear = line({ variant: { kind: 'unclear', text: 'complète' } });
    expect(summaryOf({ ingredients: [unclear, line(), line(), unknown] })).toMatchObject({
      status: 'ready',
      missing: ['kumquat'],
      unclear: ['farine'],
    });
  });

  it('ne donne pas de total quand il manque plus d’un ingrédient sur quatre', () => {
    expect(summaryOf({ ingredients: [line(), line(), unknown] })).toEqual({
      status: 'incomplete',
      missing: ['kumquat'],
    });
  });

  it('ne donne pas de total quand rien n’apporte de calories', () => {
    expect(summaryOf({ ingredients: [freeSalt] })).toEqual({ status: 'incomplete', missing: [] });
  });

  it.each([[{ servings: null }], [{ servings: 500, servingsUnit: 'g' }]])(
    'donne le total de la recette sans vraie portion',
    (servings) => {
      expect(summaryOf({ ...servings, ingredients: [line({ quantity: 200 })] })).toMatchObject({
        scope: 'recipe',
        kcal: 700,
      });
    },
  );

  it('garde les apports écrits sur la fiche', () => {
    const nutrition = { kcal: 1000, carbs: 100, protein: 50, fat: 40 };
    expect(summaryOf({ servings: 2, nutrition })).toMatchObject({
      source: 'sheet',
      kcal: 500,
      grams: { protein: 25, carbs: 50, fat: 20 },
    });
  });
});

describe('Repères d’un plat', () => {
  const dish = { category: 'Végétarien', servings: 2 };
  const leeks = (quantity: number) => line({ ingredientId: 'poireau', name: 'poireau', quantity });
  const benchmarksOf = (overrides: Partial<Recipe>) => {
    const summary = summaryOf({ ...dish, ...overrides });
    return summary.status === 'ready' ? summary.benchmarks : null;
  };
  const levelsOf = (overrides: Partial<Recipe>) =>
    Object.fromEntries((benchmarksOf(overrides) ?? []).map(({ key, level }) => [key, level]));

  it('compare les quantités par personne aux repères', () => {
    expect(benchmarksOf({ ingredients: [leeks(400)] })).toEqual([
      { key: 'produce', value: 200, target: 150, level: 'good', causes: [] },
      { key: 'fiber', value: 6, target: 7, level: 'low', causes: [] },
      { key: 'protein', value: expect.closeTo(16.7, 1), target: 10, level: 'good', causes: [] },
      { key: 'saturated', value: 0, target: 10, level: 'good', causes: [] },
    ]);
  });

  it.each([
    [268, 'low'],
    [272, 'good'],
  ])('tolère un dixième d’écart : %i g de légumes pour deux', (quantity, produce) => {
    expect(levelsOf({ ingredients: [leeks(quantity)] })).toMatchObject({ produce });
  });

  it('signale trop de graisses saturées et pas assez de protéines', () => {
    const fatty = line({ ingredientId: 'beurre', name: 'beurre', quantity: 100 });
    expect(levelsOf({ ingredients: [fatty] })).toMatchObject({ saturated: 'high', protein: 'low' });
  });

  it('nomme les ingrédients qui pèsent le plus, seulement si c’est trop', () => {
    const butterLine = (name: string, quantity: number) => line({ ingredientId: 'beurre', name, quantity });
    const causesOf = (ingredients: Recipe['ingredients']) =>
      benchmarksOf({ ingredients })?.map(({ key, causes }) => [key, causes]);

    expect(
      causesOf([
        butterLine('crème', 30),
        butterLine('beurre', 25),
        butterLine('beurre', 25),
        butterLine('fromage', 15),
        butterLine('lait', 5),
        leeks(400),
      ]),
    ).toEqual([
      ['produce', []],
      ['fiber', []],
      ['protein', []],
      [
        'saturated',
        [
          { name: 'beurre', share: 50 },
          { name: 'crème', share: 30 },
          { name: 'fromage', share: 15 },
        ],
      ],
    ]);
    expect(causesOf([leeks(400)])?.every(([, causes]) => causes?.length === 0)).toBe(true);
  });

  it('ne nomme pas plus de trois ingrédients, ni ceux qui pèsent peu', () => {
    const names = (quantities: number[]) =>
      benchmarksOf({
        ingredients: quantities.map((quantity, index) =>
          line({ ingredientId: 'beurre', name: `beurre ${index}`, quantity }),
        ),
      })
        ?.at(-1)
        ?.causes.map(({ name }) => name);
    expect(names([30, 26, 24, 20])).toEqual(['beurre 0', 'beurre 1', 'beurre 2']);
    expect(names([95, 5])).toEqual(['beurre 0']);
  });

  it('suit la variante', () => {
    const swapped = line({
      quantity: 400,
      variant: { kind: 'replace', by: [ingredient({ ingredientId: 'poireau', quantity: 400 })] },
    });
    expect(levelsOf({ ingredients: [swapped] })).toMatchObject({ produce: 'good' });
  });

  it('ne garde que les parts de calories sans vraie portion', () => {
    expect(Object.keys(levelsOf({ servings: null, ingredients: [leeks(400)] }))).toEqual([
      'protein',
      'saturated',
    ]);
  });

  it('ne juge pas ce qui n’est pas un plat', () => {
    expect(benchmarksOf({ category: 'Desserts', ingredients: [leeks(400)] })).toEqual([]);
    expect(benchmarksOf({ category: ' apero ', ingredients: [leeks(400)] })).toEqual([]);
  });

  it('prend les protéines de la fiche, le reste des ingrédients', () => {
    const nutrition = { kcal: 1000, carbs: 200, protein: 5, fat: 20 };
    expect(levelsOf({ nutrition, ingredients: [leeks(400)] })).toMatchObject({
      produce: 'good',
      protein: 'low',
    });
  });

  it('ne compare pas une fiche dont trop d’ingrédients sont inconnus', () => {
    const nutrition = { kcal: 1000, carbs: 200, protein: 5, fat: 20 };
    expect(benchmarksOf({ nutrition, ingredients: [unknown] })).toEqual([]);
  });
});

describe('NutritionTable', () => {
  it('couvre tout le catalogue, sauf ce qui n’est pas un ingrédient précis', () => {
    const table = new NutritionTable();
    expect(catalogue.filter(({ id }) => !table.find(id)).map(({ id }) => id)).toEqual(['parfum-au-choix']);
  });
});
