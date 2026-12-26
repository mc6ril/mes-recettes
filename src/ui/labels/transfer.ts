import type { ImportReport } from '@/core/usecases/recipes';
import { unsharedLabel } from './friends';

const plural = (count: number): string => (count > 1 ? 's' : '');

const recipes = (count: number, what: string): string =>
  `${count} recette${plural(count)} ${what}${plural(count)}`;

/** Bilan d'un import : seulement ce qui s'est produit. */
export const importedLabel = ({ added, updated, skipped, unshared }: ImportReport): string => {
  const parts = [
    added > 0 && recipes(added, 'importée'),
    updated > 0 && recipes(updated, 'mise').concat(' à jour'),
    skipped > 0 && recipes(skipped, 'inchangée'),
  ].filter(Boolean);
  const report = `${parts.join(', ')}.`;
  return unshared > 0 ? `${report} ${unsharedLabel(unshared)}` : report;
};

export const exportedLabel = (count: number): string => `${recipes(count, 'exportée')}.`;

export const adoptLabel = (count: number): string =>
  count > 1 ? `Suivre la base pour ${count} recettes` : 'Suivre la base pour 1 recette';

export const adoptedLabel = (count: number): string =>
  count > 1 ? `${count} recettes suivent la base commune.` : '1 recette suit la base commune.';
