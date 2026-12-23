import type { RecipeSort } from '@/core/recettes/filters';
import type { VariantForm } from '@/core/recettes/form';
import type { Balance, Ingredient, Meal, Recipe } from '@/core/recettes/model';
import { MONTH_NAMES } from '@/core/recettes/season';
import { formatRange, scale } from '@/core/shared/quantity';

export const MEAL_LABELS: Record<Meal, string> = { dejeuner: 'Déjeuner', diner: 'Dîner', entree: 'Entrée' };

export const SORT_LABELS: Record<RecipeSort, string> = {
  title: 'De A à Z',
  titleReversed: 'De Z à A',
  recent: 'Faites récemment',
  forgotten: 'Pas faites depuis longtemps',
  quickest: 'Les plus rapides',
  longest: 'Les plus longues',
};

export const BALANCE_LABELS: Record<Balance, string> = {
  equilibre: 'Équilibrée',
  plaisir: 'Plaisir',
  mixte: 'Entre équilibre et plaisir',
};

/** « personnes » devient « personne » au singulier ; les autres unités de la fiche restent telles quelles. */
export const servingsLabel = (servings: number, unit: string): string =>
  servings < 2 && unit.endsWith('s') ? unit.slice(0, -1) : unit;

export const quantityLabel = (line: Ingredient, servings: number, base: number | null): string =>
  formatRange(scale(line.quantity, servings, base), scale(line.quantityMax, servings, base), line.unit);

export const STRUCK_LABELS = {
  replaced: 'remplacé dans votre variante',
  removed: 'retiré de votre variante',
};

export const VARIANT_CHOICES: { value: VariantForm['kind']; label: string }[] = [
  { value: 'replace', label: 'Remplacer' },
  { value: 'remove', label: 'Retirer' },
  { value: 'add', label: 'Ajout' },
];

/** Lecture de la saisie : on voit tout de suite une quantité mal comprise. */
export const entryHintLabel = (ingredient: Ingredient | null, aisle: string | null): string =>
  ingredient
    ? `${formatRange(ingredient.quantity, ingredient.quantityMax, ingredient.unit) || 'Sans quantité'} · ${aisle}`
    : '';

const monthYear = (key: string): string => {
  const [year, month] = key.split('-');
  return `${MONTH_NAMES[Number(month) - 1] ?? ''} ${year}`;
};

/** « 23 décembre 2026 », ou « août 2023 » quand le jour est inconnu. */
export const cookedLabel = (key: string): string => {
  const day = key.split('-')[2];
  return day ? `${Number(day)} ${monthYear(key)}` : monthYear(key);
};

export const lastCookedLabel = ({ lastCooked, cookedOn }: Recipe): string => {
  if (!lastCooked) {
    return 'Pas encore de date de réalisation';
  }
  const times = cookedOn.length > 1 ? `, ${cookedOn.length} fois en tout` : '';
  return `Faite pour la dernière fois en ${cookedLabel(lastCooked)}${times}`.replace(/en (\d)/, 'le $1');
};
