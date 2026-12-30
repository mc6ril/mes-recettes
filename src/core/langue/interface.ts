import type { IngredientCatalogueInterface } from '../ingredients/interface';
import type { IngredientReaderInterface } from '../recettes/interface';

/** Ordre alphabétique d'une langue. */
export type TextOrder = (a: string, b: string) => number;

/** Façon d'écrire une ligne d'ingrédient. */
export type IngredientWriting = {
  /** Écritures acceptées de chaque code d'unité, la plus longue d'abord. */
  units: [RegExp, string][];
  /** Mot entre les deux bornes d'une fourchette. */
  range: string;
  decimalMark: string;
  /** « un », « une » : vaut 1 en début de ligne. */
  one: RegExp;
  /** Mots entre la quantité et le nom. */
  link: RegExp;
};

/** Valeurs enregistrées quand la personne n'a rien précisé. */
export type DefaultWords = { category: string; servingsUnit: string; author: string; maximum: string };

/** Mentions des fiches converties depuis Word. */
export type SourceFileWords = { removed: string; added: string; tablespoon: string; servingsUnit: string };

/** Ce que le core attend d'une langue ; fourni par `ui/locales`. */
export type KitchenLanguage = {
  catalogue: IngredientCatalogueInterface;
  reader: IngredientReaderInterface;
  compare: TextOrder;
  words: DefaultWords;
  sourceFile: SourceFileWords;
  /** Durée citée dans une étape : heures, minutes en plus, ou minutes seules. */
  duration: RegExp;
};
