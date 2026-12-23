import { parseRecipeFile } from '@/core/recettes/importRecipes';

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
      adaptation: '40g ou 1cs max',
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
    const result = parseRecipeFile(JSON.stringify([source]));
    expect(result).toMatchObject({
      ok: true,
      value: [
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
            { adaptation: { kind: 'replace', text: '40 g ou 1 c. à s. max' } },
            { adaptation: { kind: 'remove', text: '' } },
            { adaptation: { kind: 'add', text: '' } },
          ],
        },
      ],
    });
  });

  it.each([
    ['pas du json', 'import-not-json'],
    ['{}', 'import-not-recognized'],
    ['[]', 'import-not-recognized'],
    ['[{"titre":"x"}]', 'import-not-recognized'],
  ])('refuse « %s »', (text, code) => {
    expect(parseRecipeFile(text)).toMatchObject({ ok: false, error: { code } });
  });
});
