import type { ShoppingList } from '@/core/domain/shopping/model';
import { type ShoppingEntry, useShoppingAisles } from '@/hooks/shopping/useShoppingAisles';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import { t } from '@/ui/locales/t';
import ShoppingRow from './ShoppingRow';

/** Rayons du magasin, puis les basiques à vérifier dans le placard. */
const ShoppingAisles = ({ list }: { list: ShoppingList }) => {
  const { aisles, pantry } = useShoppingAisles(list);
  const rows = (entries: ShoppingEntry[]) =>
    entries.map((entry) => <ShoppingRow key={entry.key} entry={entry} />);

  return (
    <div className="gap-x-10 lg:columns-2">
      {aisles.map(({ id, name, entries }) => (
        <section key={id} className="mb-7 break-inside-avoid" aria-label={name}>
          <Title level={2} size="section" className="border-b-2 border-ink pb-1.5">
            {name}
          </Title>
          <ul>{rows(entries)}</ul>
        </section>
      ))}
      {pantry.length > 0 && (
        <section
          className="mb-7 break-inside-avoid rounded-md bg-surface-sunken px-4 pt-3"
          aria-label={t('shopping.pantry')}
        >
          <Title level={2} size="section">
            {t('shopping.pantry')}
          </Title>
          <Text variant="caption">{t('shopping.pantryHint')}</Text>
          <ul>{rows(pantry)}</ul>
        </section>
      )}
    </div>
  );
};

export default ShoppingAisles;
