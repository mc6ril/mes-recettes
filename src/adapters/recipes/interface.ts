import type {
  IngredientCatalogueInterface,
  IngredientReaderInterface,
} from '@/core/domain/ingredients/interface';
import type { Notebook, RecipeContent, RecipePartsInterface } from '@/core/domain/notebook/interface';
import type { IngredientLine, Recipe, RecipeEdit, Variant } from '@/core/domain/recipe/model';
import type { StorageRulesInterface } from '@/core/domain/recipe-storage/interface';

export type LegacyAdaptation = { kind: 'replace' | 'remove' | 'add'; text: string };

/** De quoi comprendre une variante écrite en texte par une ancienne version. */
export type LegacyReading = {
  catalogue: IngredientCatalogueInterface;
  reader: IngredientReaderInterface;
  words: { maximum: string };
};

export type RecipeReading = LegacyReading & { rules: StorageRulesInterface };

export interface LegacyVariantInterface {
  readonly variant: Variant;
}

export type StoredLine = Omit<IngredientLine, 'variant'> & {
  variant?: Variant | null;
  adaptation?: LegacyAdaptation | null;
};

export type StoredRecipe = Omit<
  RecipeContent,
  'ingredients' | 'history' | 'batchCooking' | 'keepPrivate' | 'copiedFrom'
> &
  Partial<Notebook> & {
    ingredients: StoredLine[];
    history?: RecipeEdit[];
    batchCooking?: boolean;
    keepPrivate?: boolean;
    copiedFrom?: string | null;
  };

export interface RecipeUpgradeInterface {
  readonly recipe: Recipe;
}

export interface ReceivedRecipesInterface {
  readonly recipes: Recipe[];
}

/** Passage d'une recette à sa forme enregistrée, et retour. */
export interface RecipeCodecInterface {
  /** Recette de la base ou du foyer, même enregistrée par une ancienne version. */
  read(stored: StoredRecipe): Recipe;
  /** Recettes reçues d'un autre foyer, par identifiant ; une recette illisible est ignorée. */
  readShared(contents: unknown): Recipe[];
  /** Sépare la recette de ce que le foyer en a noté. */
  split(recipe: Recipe): RecipePartsInterface;
}
