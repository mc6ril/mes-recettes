import type { RecipeReading } from '@/adapters/recipes/interface';
import { StorageRules } from '@/core/domain/recipe-storage/StorageRules';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

/** De quoi lire une recette enregistrée, comme dans le container. */
export const recipeReading: RecipeReading = {
  ...kitchenLanguage,
  rules: new StorageRules(kitchenLanguage.catalogue),
};
