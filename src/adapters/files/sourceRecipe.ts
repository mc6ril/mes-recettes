import type { LegacyAdaptation, LegacyReading, StoredRecipe } from '@/adapters/recipes/interface';
import { LegacyVariant } from '@/adapters/recipes/LegacyVariant';
import type { Ingredient } from '@/core/domain/ingredients/model';
import type { Balance, IngredientLine, Meal } from '@/core/domain/recipe/model';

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

/** Mentions écrites en français dans ces fiches : elles font partie du format. */
const REMOVED = 'supprimé';
const ADDED = 'ajout de la version';
const TABLESPOON = 'c. à s.';
const DEFAULT_SERVINGS_UNIT = 'portions';

const BALANCES: Record<string, Balance> = {
  equilibre: 'equilibre',
  plaisir: 'plaisir',
  'equilibre/plaisir': 'mixte',
};

/** « 40g » devient « 40 g », et « 1cs » s'écrit en toutes lettres, comme partout ailleurs. */
const spacedUnits = (text: string): string =>
  text.replace(/(\d)\s*(g|cl|ml)\b/g, '$1 $2').replace(/(\d)\s*cs\b/g, `$1 ${TABLESPOON}`);

const toAdaptation = (text: string | null | undefined): LegacyAdaptation | null => {
  if (!text) {
    return null;
  }
  if (text.startsWith(REMOVED)) {
    return { kind: 'remove', text: '' };
  }
  return text.startsWith(ADDED) ? { kind: 'add', text: '' } : { kind: 'replace', text: spacedUnits(text) };
};

const toLine = (source: SourceIngredient, reading: LegacyReading): IngredientLine => {
  const ingredient: Ingredient = {
    ingredientId: source.ingredientId,
    name: source.nom,
    quantity: source.quantite,
    quantityMax: source.quantiteMax ?? null,
    unit: source.unite,
    note: source.note ?? null,
  };
  const adaptation = toAdaptation(source.adaptation);
  return {
    ...ingredient,
    variant: adaptation && new LegacyVariant(ingredient, adaptation, reading).variant,
    group: source.groupe ?? null,
  };
};

export const toStoredRecipe = (source: SourceRecipe, reading: LegacyReading): StoredRecipe => ({
  id: source.id,
  title: source.titre,
  category: source.categorie,
  subcategory: source.sousCategorie ?? null,
  months: source.saisonMois ?? [],
  meals: source.repas ?? [],
  balance: BALANCES[source.equilibre ?? ''] ?? null,
  servings: source.portions ?? null,
  servingsMax: source.portionsMax ?? null,
  servingsUnit: source.portionsUnite ?? DEFAULT_SERVINGS_UNIT,
  totalMinutes: source.tempsTotalMin ?? null,
  prepMinutes: source.tempsPreparationMin ?? null,
  drink: source.cave ?? null,
  ingredients: source.ingredients.map((line) => toLine(line, reading)),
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

export const isSourceRecipe = (value: unknown): value is SourceRecipe => {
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
