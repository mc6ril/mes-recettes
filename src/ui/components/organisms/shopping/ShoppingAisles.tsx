import type { ShoppingItem, ShoppingList } from '@/core/courses/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useHousehold } from '@/hooks/app/useKitchen';
import { useReport } from '@/hooks/app/useReport';
import { useCurrentUser } from '@/hooks/auth/useAuth';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import { t } from '@/ui/locales/t';
import ShoppingRow from './ShoppingRow';

/** Rayons du magasin, puis les basiques à vérifier dans le placard. */
const ShoppingAisles = ({ list }: { list: ShoppingList }) => {
  const { shopping } = useContainer();
  const user = useCurrentUser();
  const { memberNames } = useHousehold();
  const report = useReport();

  const rows = (items: ShoppingItem[]) =>
    items.map((item) => (
      <ShoppingRow
        key={item.key}
        item={item}
        checkedByOther={
          item.checkedBy && item.checkedBy !== user.id ? (memberNames[item.checkedBy] ?? null) : null
        }
        onToggle={(toggled) => report(shopping.toggle(toggled, user.id))}
        onRemove={(extraId) => report(shopping.removeExtra(extraId))}
      />
    ));

  return (
    <div className="gap-x-10 lg:columns-2">
      {list.aisles.map(({ name, items }) => (
        <section key={name} className="mb-7 break-inside-avoid" aria-label={name}>
          <Title level={2} size="section" className="border-b-2 border-ink pb-1.5">
            {name}
          </Title>
          <ul>{rows(items)}</ul>
        </section>
      ))}
      {list.pantry.length > 0 && (
        <section
          className="mb-7 break-inside-avoid rounded-md bg-surface-sunken px-4 pt-3"
          aria-label={t('shopping.pantry')}
        >
          <Title level={2} size="section">
            {t('shopping.pantry')}
          </Title>
          <Text variant="caption">{t('shopping.pantryHint')}</Text>
          <ul>{rows(list.pantry)}</ul>
        </section>
      )}
    </div>
  );
};

export default ShoppingAisles;
