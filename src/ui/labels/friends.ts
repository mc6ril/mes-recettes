export const FRIENDSHIP_TERMS =
  'Chaque foyer verra toutes les recettes créées ou importées par l’autre, y compris les anciennes. Les notes, les variantes et les courses restent chez chacun.';

export const UNSHARED_MESSAGE = 'Recette enregistrée chez vous, mais plus de place pour la partager';

export const unsharedLabel = (count: number): string =>
  count > 1
    ? `${count} recettes restent chez vous : plus de place pour les partager.`
    : '1 recette reste chez vous : plus de place pour la partager.';

export const receivedLabel = (count: number): string => {
  if (count === 0) {
    return 'Ses recettes arriveront quand ce foyer ouvrira l’app.';
  }
  return count > 1 ? `${count} recettes partagées` : '1 recette partagée';
};

export const captionLabel = (category: string, friendName: string | null): string =>
  friendName ? `${category}, chez ${friendName}` : category;
