import catalogue from '@/core/ingredients/catalogue.json';
import { IngredientWeight } from '@/core/nutrition/IngredientWeight';
import type { IngredientNutrition, NutritionTableInterface } from '@/core/nutrition/interface';
import { NutritionTable } from '@/core/nutrition/NutritionTable';
import { RecipeNutrition } from '@/core/nutrition/RecipeNutrition';
import type { Recipe } from '@/core/recettes/model';
import { ingredient, line, recipe } from '../support/fixtures';

const flour: IngredientNutrition = {
  id: 'farine',
  ciqual: null,
  kcal: 350,
  protein: 10,
  carbs: 70,
  fat: 1,
  density: 0.5,
};
const oil: IngredientNutrition = {
  id: 'huile-d-olive',
  ciqual: null,
  kcal: 900,
  protein: 0,
  carbs: 0,
  fat: 100,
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
  units: { pièce: 50, boîte: 300 },
};
const salt: IngredientNutrition = { id: 'sel', ciqual: null, kcal: 0, protein: 0, carbs: 0, fat: 0, dose: 1 };

const records = new Map([flour, oil, egg, salt].map((record) => [record.id, record]));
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

describe('NutritionTable', () => {
  it('couvre tout le catalogue, sauf ce qui n’est pas un ingrédient précis', () => {
    const table = new NutritionTable();
    expect(catalogue.filter(({ id }) => !table.find(id)).map(({ id }) => id)).toEqual(['parfum-au-choix']);
  });
});
