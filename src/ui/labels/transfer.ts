import type { ImportReport } from '@/core/usecases/recipes';

const plural = (count: number): string => (count > 1 ? 's' : '');

const recipes = (count: number, what: string): string =>
  `${count} recette${plural(count)} ${what}${plural(count)}`;

/** Bilan d'un import : seulement ce qui s'est produit. */
export const importedLabel = ({ added, updated, skipped }: ImportReport): string => {
  const parts = [
    added > 0 && recipes(added, 'importée'),
    updated > 0 && recipes(updated, 'mise').concat(' à jour'),
    skipped > 0 && recipes(skipped, 'inchangée'),
  ].filter(Boolean);
  return `${parts.join(', ')}.`;
};

export const exportedLabel = (count: number): string => `${recipes(count, 'exportée')}.`;
