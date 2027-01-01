import type { ShoppingItem, ShoppingList } from '@/core/domain/shopping/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useHousehold } from '@/hooks/app/useKitchen';
import { useReport } from '@/hooks/app/useReport';
import { useCurrentUser } from '@/hooks/auth/useAuth';
import { amountLabel, amountsLabel } from '@/ui/labels/quantity';
import { capitalize } from '@/ui/labels/text';
import { t } from '@/ui/locales/t';

/** Article prêt à afficher. */
export type ShoppingEntry = {
  key: string;
  name: string;
  /** Vide si la quantité est libre. */
  amount: string;
  sources: { recipeId: string; title: string; amount: string }[];
  checked: boolean;
  /** Prénom de l'autre personne qui a coché, null si c'est soi. */
  checkedByOther: string | null;
  toggle: () => void;
  /** Ajouts à la main réunis sur cette ligne. */
  extras: { id: string; amount: string; remove: () => void }[];
};

type ShoppingAisles = {
  aisles: { id: string; name: string; entries: ShoppingEntry[] }[];
  pantry: ShoppingEntry[];
};

/** Rayons du magasin et placard, avec leurs textes et leurs actions. */
export const useShoppingAisles = ({ aisles, pantry }: ShoppingList): ShoppingAisles => {
  const { shopping } = useContainer();
  const user = useCurrentUser();
  const { memberNames } = useHousehold();
  const report = useReport();

  const toEntry = (item: ShoppingItem): ShoppingEntry => {
    const { key, name, amounts, sources, checked, checkedBy, extras } = item;
    return {
      key,
      name: capitalize(name),
      amount: amountsLabel(amounts),
      sources: sources.map(({ recipeId, title, amount }) => ({
        recipeId,
        title,
        amount: amount ? amountLabel(amount) : '',
      })),
      checked,
      checkedByOther: checkedBy && checkedBy !== user.id ? (memberNames[checkedBy] ?? null) : null,
      toggle: () => report(shopping.toggle(item, user.id)),
      extras: extras.map((extra) => ({
        id: extra.id,
        amount: amountsLabel(extra.amounts),
        remove: () => report(shopping.removeExtra(extra.id)),
      })),
    };
  };

  return {
    aisles: aisles.map(({ id, items }) => ({ id, name: t(`aisles.${id}`), entries: items.map(toEntry) })),
    pantry: pantry.map(toEntry),
  };
};
