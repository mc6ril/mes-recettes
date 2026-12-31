import type { RecipePartsInterface } from '@/core/domain/notebook/interface';
import type { Recipe } from '@/core/domain/recipe/model';

/** Règles à suivre pour lire ou enregistrer une recette, quel que soit l'endroit où elle est gardée. */
export interface StorageRulesInterface {
  /** Le nom fait foi : un ingrédient ajouté depuis au catalogue remplace celui qui en tenait lieu. */
  link(recipe: Recipe): Recipe;
  /** Ce qu'un autre foyer a le droit de transmettre. */
  publishable(recipe: Recipe): Recipe;
  /** Sépare la recette de ce que le foyer en a noté. */
  split(recipe: Recipe): RecipePartsInterface;
}
