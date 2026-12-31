import { IngredientCatalogue } from '@/core/domain/ingredients/IngredientCatalogue';
import { IngredientReader } from '@/core/domain/ingredients/IngredientReader';
import type { IngredientWriting } from '@/core/domain/ingredients/interface';
import type { KitchenLanguage } from '@/core/domain/language/interface';
import ingredients from './ingredients.fr.json';
import { LANGUAGE, t } from './t';

const WRITING: IngredientWriting = {
  units: [
    [/^kg/i, 'kg'],
    [/^(?:grammes?|gr|g)/i, 'g'],
    [/^ml/i, 'ml'],
    [/^cl/i, 'cl'],
    [/^(?:litres?|l)/i, 'l'],
    [/^(?:cuill[eè]res? à soupe|c\.?\s?à\.?\s?soupe|c\.?\s?à\.?\s?s\.?|c\.?\s?s\.?)/i, 'cs'],
    [/^(?:cuill[eè]res? à café|c\.?\s?à\.?\s?café|c\.?\s?à\.?\s?c\.?|c\.?\s?c\.?)/i, 'cc'],
    [/^bottes?/i, 'botte'],
    [/^bouquets?/i, 'bouquet'],
    [/^gousses?/i, 'gousse'],
    [/^tranches?/i, 'tranche'],
    [/^pincées?/i, 'pincée'],
    [/^sachets?/i, 'sachet'],
    [/^feuilles?/i, 'feuille'],
    [/^branches?/i, 'branche'],
    [/^brins?/i, 'brin'],
    [/^pots?/i, 'pot'],
    [/^paquets?/i, 'paquet'],
    [/^boîtes?/i, 'boîte'],
  ],
  range: 'à',
  decimalMark: ',',
  one: /^une?\s+/i,
  link: /^(?:de la |de l['’]|du |des |de |d['’]\s?)/i,
};

const { compare } = new Intl.Collator(LANGUAGE);

const catalogue = new IngredientCatalogue([ingredients], compare);

/** Le français, tel que le core l'attend. */
export const kitchenLanguage: KitchenLanguage = {
  catalogue,
  reader: new IngredientReader(catalogue, WRITING),
  compare,
  words: {
    category: t('defaults.category'),
    servingsUnit: t('defaults.servingsUnit'),
    author: t('defaults.author'),
    maximum: t('defaults.maximum'),
  },
  sourceFile: {
    removed: 'supprimé',
    added: 'ajout de la version',
    tablespoon: 'c. à s.',
    servingsUnit: 'portions',
  },
  duration:
    /(\d+)\s*h(?:eures?)?\b\s*(\d{1,2})?(?!\s*(?:min|\d))|(\d+)\s*(?:(?:à|-|–)\s*\d+\s*)?min(?:utes?|\b)/gi,
};
