import { t } from '@/ui/locales/t';

/** Message affiché quand on ajoute une recette aux courses ou qu'on l'en retire. */
export const shoppingToggledLabel = (added: boolean): string =>
  added ? t('shopping.added') : t('shopping.removed');
