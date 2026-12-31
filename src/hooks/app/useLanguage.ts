import type { KitchenLanguage } from '@/core/domain/language/interface';
import { useContainer } from './useContainer';

/** Langue du core : catalogue d'ingrédients, lecture d'une ligne, ordre alphabétique. */
export const useLanguage = (): KitchenLanguage => useContainer().language;
