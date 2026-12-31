import { ingredient, line, recipe } from '@tests/support/fixtures';
import { exportRecipes } from '@/core/domain/recipe-transfer/exportRecipes';
import { parseRecipeFile } from '@/core/domain/recipe-transfer/parseRecipeFile';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

const read = (text: string) => parseRecipeFile(text, kitchenLanguage);

const source = {
  id: 'cake',
  titre: 'Cake',
  categorie: 'Desserts',
  sousCategorie: null,
  saisonMois: [5, 6],
  repas: ['dejeuner'],
  equilibre: 'equilibre/plaisir',
  portions: 6,
  portionsMax: null,
  portionsUnite: 'personnes',
  tempsTotalMin: 60,
  tempsPreparationMin: null,
  cave: 'un thé.',
  ingredients: [
    {
      ingredientId: 'sucre',
      nom: 'sucre',
      quantite: 80,
      quantiteMax: null,
      unite: 'g',
      note: null,
      adaptation: '40g',
    },
    {
      ingredientId: 'miel',
      nom: 'miel',
      quantite: 1,
      quantiteMax: null,
      unite: 'cs',
      note: null,
      adaptation: 'supprimé : miel',
    },
    {
      ingredientId: 'oeuf',
      nom: 'œufs',
      quantite: 2,
      quantiteMax: null,
      unite: null,
      note: null,
      adaptation: 'ajout de la version adaptée',
    },
  ],
  ustensiles: [],
  etapes: ['Mélangez.'],
  etapesAdaptation: [],
  ajouts: ['80 g jambon'],
  notes: ['Un peu juste'],
  notesSante: ['À limiter'],
  nutrition: { texte: '', totalKcal: 1300, glucidesG: 150, proteinesG: 80, lipidesG: 30 },
  derniereRealisation: '2023-08',
  realisations: [{ date: '2023-08' }],
  source: { fichier: 'x.docx' },
};

describe('parseRecipeFile', () => {
  it('convertit une recette et ses trois sortes de variantes', () => {
    const result = read(JSON.stringify([source]));
    expect(result).toMatchObject({
      ok: true,
      value: {
        complete: false,
        recipes: [
          {
            title: 'Cake',
            balance: 'mixte',
            drink: 'un thé.',
            healthNotes: ['À limiter'],
            suggestions: ['80 g jambon'],
            nutrition: { kcal: 1300, carbs: 150, protein: 80, fat: 30 },
            cookedOn: ['2023-08'],
            lastCooked: '2023-08',
            freeNote: '',
            ingredients: [
              { variant: { kind: 'replace', by: [{ ingredientId: 'sucre', quantity: 40, unit: 'g' }] } },
              { variant: { kind: 'remove' } },
              { variant: { kind: 'add' } },
            ],
          },
        ],
      },
    });
  });

  it.each([
    ['pas du json', 'import-not-json'],
    ['{}', 'import-not-recognized'],
    ['[]', 'import-not-recognized'],
    ['[{"titre":"x"}]', 'import-not-recognized'],
    ['{"format":"mes-recettes","version":1,"recipes":[{"id":"x"}]}', 'import-not-recognized'],
    ['{"format":"mes-recettes","version":3,"recipes":[]}', 'import-too-recent'],
  ])('refuse « %s »', (text, code) => {
    expect(read(text)).toMatchObject({ ok: false, error: { code } });
  });
});

describe('exportRecipes', () => {
  it('se relit à l’identique, notes et réalisations comprises, dans l’ordre des titres', () => {
    const quiche = recipe({
      id: 'quiche',
      title: 'Quiche',
      freeNote: 'Moins de sel',
      healthNotes: ['Petite part'],
      cookedOn: ['2023-08', '2026-12-23'],
      lastCooked: '2026-12-23',
      history: [
        {
          at: '2026-12-23T12:00:00.000Z',
          by: 'Claude AI',
          changes: [
            { kind: 'changed', from: ingredient(), to: ingredient({ quantity: 40 }) },
            { kind: 'field', field: 'steps' },
          ],
        },
      ],
      nutrition: { kcal: 1, carbs: 2, protein: 3, fat: 4 },
      ingredients: [line({ variant: { kind: 'replace', by: [ingredient({ quantity: 40 })] } })],
    });
    const cake = recipe({ id: 'cake', title: 'Cake' });
    expect(read(exportRecipes([quiche, cake], new Date(2026, 11, 23), kitchenLanguage.compare))).toEqual({
      ok: true,
      value: { complete: true, recipes: [cake, quiche] },
    });
  });

  it('relit une sauvegarde faite avant les variantes structurées', () => {
    const { variant: _variant, ...stored } = line();
    const {
      history: _history,
      batchCooking: _batchCooking,
      keepPrivate: _keepPrivate,
      copiedFrom: _copiedFrom,
      ...withoutHistory
    } = recipe();
    const old = { ...withoutHistory, ingredients: [{ ...stored, adaptation: { kind: 'remove', text: '' } }] };
    expect(read(JSON.stringify({ format: 'mes-recettes', version: 1, recipes: [old] }))).toEqual({
      ok: true,
      value: { complete: true, recipes: [recipe({ ingredients: [line({ variant: { kind: 'remove' } })] })] },
    });
  });
});
