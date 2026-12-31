import type {
  IngredientCatalogueInterface,
  IngredientReaderInterface,
} from '@/core/domain/ingredients/interface';
import type { TextOrder } from '@/core/shared/text';

/** Valeurs enregistrées quand la personne n'a rien précisé. */
export type DefaultWords = { category: string; servingsUnit: string; author: string; maximum: string };

/** Ce que le core attend d'une langue ; fourni par `ui/locales`. */
export type KitchenLanguage = {
  catalogue: IngredientCatalogueInterface;
  reader: IngredientReaderInterface;
  compare: TextOrder;
  words: DefaultWords;
  /** Durée citée dans une étape : heures, minutes en plus, ou minutes seules. */
  duration: RegExp;
};
