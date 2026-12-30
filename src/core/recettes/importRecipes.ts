import type { KitchenLanguage } from '../langue/interface';
import { fail, ok, type Result } from '../shared/errors';
import type { LegacyAdaptation, StoredRecipe, VariantFile } from '../variantes/interface';
import { LegacyVariant } from '../variantes/LegacyVariant';
import { RecipeUpgrade } from '../variantes/RecipeUpgrade';
import { isVariantFile, readVariants } from '../variantes/readVariants';
import type { Balance, Ingredient, IngredientLine, Meal, Recipe } from './model';
import { isExport, readExport } from './readExport';

/** Fiche telle que produite par la conversion des fichiers Word (recettes.json). */
type SourceIngredient = {
  ingredientId: string;
  nom: string;
  quantite: number | null;
  quantiteMax?: number | null;
  unite: string | null;
  note?: string | null;
  adaptation?: string | null;
  groupe?: string | null;
};

type SourceRecipe = {
  id: string;
  titre: string;
  categorie: string;
  sousCategorie?: string | null;
  saisonMois?: number[];
  repas?: Meal[];
  equilibre?: string | null;
  portions?: number | null;
  portionsMax?: number | null;
  portionsUnite?: string | null;
  tempsTotalMin?: number | null;
  tempsPreparationMin?: number | null;
  cave?: string | null;
  ingredients: SourceIngredient[];
  ustensiles?: string[];
  etapes: string[];
  etapesAdaptation?: string[];
  ajouts?: string[];
  notes?: string[];
  notesSante?: string[];
  nutrition?: { totalKcal: number; glucidesG: number; proteinesG: number; lipidesG: number } | null;
  derniereRealisation?: string | null;
  realisations?: { date: string }[];
};

const BALANCES: Record<string, Balance> = {
  equilibre: 'equilibre',
  plaisir: 'plaisir',
  'equilibre/plaisir': 'mixte',
};

/** « 40g » devient « 40 g », et « 1cs » s'écrit en toutes lettres, comme partout ailleurs. */
const spacedUnits = (text: string, tablespoon: string): string =>
  text.replace(/(\d)\s*(g|cl|ml)\b/g, '$1 $2').replace(/(\d)\s*cs\b/g, `$1 ${tablespoon}`);

const toAdaptation = (
  text: string | null | undefined,
  { removed, added, tablespoon }: KitchenLanguage['sourceFile'],
): LegacyAdaptation | null => {
  if (!text) {
    return null;
  }
  if (text.startsWith(removed)) {
    return { kind: 'remove', text: '' };
  }
  return text.startsWith(added)
    ? { kind: 'add', text: '' }
    : { kind: 'replace', text: spacedUnits(text, tablespoon) };
};

const toLine = (source: SourceIngredient, language: KitchenLanguage): IngredientLine => {
  const ingredient: Ingredient = {
    ingredientId: source.ingredientId,
    name: source.nom,
    quantity: source.quantite,
    quantityMax: source.quantiteMax ?? null,
    unit: source.unite,
    note: source.note ?? null,
  };
  const adaptation = toAdaptation(source.adaptation, language.sourceFile);
  return {
    ...ingredient,
    variant: adaptation && new LegacyVariant(ingredient, adaptation, language).variant,
    group: source.groupe ?? null,
  };
};

const toRecipe = (source: SourceRecipe, language: KitchenLanguage): StoredRecipe => ({
  id: source.id,
  title: source.titre,
  category: source.categorie,
  subcategory: source.sousCategorie ?? null,
  months: source.saisonMois ?? [],
  meals: source.repas ?? [],
  balance: BALANCES[source.equilibre ?? ''] ?? null,
  servings: source.portions ?? null,
  servingsMax: source.portionsMax ?? null,
  servingsUnit: source.portionsUnite ?? language.sourceFile.servingsUnit,
  totalMinutes: source.tempsTotalMin ?? null,
  prepMinutes: source.tempsPreparationMin ?? null,
  drink: source.cave ?? null,
  ingredients: source.ingredients.map((line) => toLine(line, language)),
  utensils: source.ustensiles ?? [],
  steps: source.etapes,
  adaptedSteps: source.etapesAdaptation ?? [],
  suggestions: source.ajouts ?? [],
  notes: source.notes ?? [],
  healthNotes: source.notesSante ?? [],
  freeNote: '',
  nutrition: source.nutrition
    ? {
        kcal: source.nutrition.totalKcal,
        carbs: source.nutrition.glucidesG,
        protein: source.nutrition.proteinesG,
        fat: source.nutrition.lipidesG,
      }
    : null,
  lastCooked: source.derniereRealisation ?? null,
  cookedOn: (source.realisations ?? []).map(({ date }) => date),
  history: [],
});

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';

const isSource = (value: unknown): value is SourceRecipe => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    isText(candidate.id) &&
    !candidate.id.includes('/') &&
    isText(candidate.titre) &&
    isText(candidate.categorie) &&
    Array.isArray(candidate.ingredients) &&
    candidate.ingredients.every(
      (line: Partial<SourceIngredient> | null) => isText(line?.ingredientId) && isText(line?.nom),
    ) &&
    Array.isArray(candidate.etapes)
  );
};

export const parseJson = (text: string): Result<unknown> => {
  try {
    return ok(JSON.parse(text));
  } catch {
    return fail('import-not-json');
  }
};

/** `complete` : sauvegarde de l'app, avec notes et modifications ; faux pour les fiches Word. */
export type RecipeFile = { complete: boolean; recipes: Recipe[] };

/** Tout ou rien : une seule fiche illisible refuse le fichier. */
export const parseRecipeFile = (
  text: string,
  language: KitchenLanguage,
): Result<RecipeFile | VariantFile> => {
  const parsed = parseJson(text);
  if (!parsed.ok) {
    return parsed;
  }
  const { value } = parsed;
  if (isVariantFile(value)) {
    return readVariants(value);
  }
  if (isExport(value)) {
    const recipes = readExport(value, language);
    return recipes.ok ? ok({ complete: true, recipes: recipes.value }) : recipes;
  }
  return Array.isArray(value) && value.length > 0 && value.every(isSource)
    ? ok({
        complete: false,
        recipes: value.map((source) => new RecipeUpgrade(toRecipe(source, language), language).recipe),
      })
    : fail('import-not-recognized');
};
