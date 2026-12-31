import type { Ingredient } from '@/core/domain/ingredients/model';
import type { Recipe, Variant } from '@/core/domain/recipe/model';
import type { Result } from '@/core/shared/errors';

/** `complete` : sauvegarde de l'app, avec notes et modifications ; faux pour les fiches Word. */
export type RecipeFile = { complete: boolean; recipes: Recipe[] };

export type ImportPlan = { added: Recipe[]; updated: Recipe[]; skipped: number };

/** `unshared` : recettes que les amis ne voient plus. */
export type ImportReport = { added: number; updated: number; skipped: number; unshared: number };

export type ProposalContent = {
  id: string;
  ingredients: Ingredient[];
  changes: { index: number; variant: Variant }[];
  added: Ingredient[];
  steps: string[];
};

export type VariantFile = { author: string; proposals: ProposalContent[] };

/** Fichiers de recettes échangés avec l'extérieur. */
export interface RecipeFilesInterface {
  /** Tout ou rien : une seule fiche illisible refuse le fichier. */
  read(text: string): Result<RecipeFile | VariantFile>;
  /** Sauvegarde complète, que `read` relit telle quelle. */
  write(recipes: Recipe[], exportedAt: Date): string;
}

export interface VariantProposalInterface {
  appliedTo(recipe: Recipe): Recipe | null;
}

export interface VariantPlanInterface {
  readonly plan: ImportPlan;
}
