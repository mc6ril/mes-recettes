import { ChevronDown, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { ShoppingEntry } from '@/hooks/shopping/useShoppingAisles';
import IconButton from '@/ui/components/atoms/action/IconButton';
import CheckMark from '@/ui/components/atoms/form/CheckMark';
import Text from '@/ui/components/atoms/text/Text';
import { t } from '@/ui/locales/t';

/** Article à acheter : toute la ligne se coche, la flèche montre de quelles recettes il vient. */
const ShoppingRow = ({ entry }: { entry: ShoppingEntry }) => {
  const [open, setOpen] = useState(false);
  const { name, amount, sources, checked, checkedByOther, toggle, extras } = entry;
  const addedOnly = sources.length === 0 ? extras[0] : undefined;
  return (
    <motion.li layout="position" className="border-b last:border-0">
      <div className="flex items-center">
        <label className="flex min-h-13 flex-1 cursor-pointer items-center gap-3 rounded-sm py-2 has-focus-visible:outline-2 has-focus-visible:outline-accent">
          <input
            type="checkbox"
            checked={checked}
            onChange={toggle}
            aria-label={[name, amount].filter(Boolean).join(', ')}
            className="sr-only"
          />
          <CheckMark checked={checked} />
          <Text as="span" variant="inherit" className="flex flex-1 flex-wrap items-baseline gap-x-2">
            <Text
              as="span"
              variant="label"
              tone={checked ? 'muted' : undefined}
              className={checked ? 'line-through' : undefined}
            >
              {name}
            </Text>
            {checkedByOther && (
              <Text as="span" variant="caption">
                {t('shopping.checkedBy', { name: checkedByOther })}
              </Text>
            )}
          </Text>
          <Text as="span" variant="value" tone={checked ? 'muted' : undefined}>
            {amount}
          </Text>
        </label>
        {addedOnly ? (
          <IconButton icon={X} label={t('shopping.removeItem', { name })} onClick={addedOnly.remove} small />
        ) : (
          <IconButton
            icon={ChevronDown}
            label={t('shopping.recipesUsing', { name })}
            expanded={open}
            onClick={() => setOpen(!open)}
            small
          />
        )}
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden pl-9"
          >
            {sources.map(({ recipeId, title, amount: needed }, index) => (
              <li key={`${recipeId}-${index}`} className="flex justify-between gap-4 pr-11 pb-2">
                <Text as="span" variant="caption">
                  {title}
                </Text>
                <Text as="span" variant="caption" className="shrink-0 tabular-nums">
                  {needed}
                </Text>
              </li>
            ))}
            {extras.map(({ id, amount: kept, remove }) => (
              <li key={id} className="flex items-center justify-between gap-4 pb-2">
                <Text as="span" variant="caption">
                  {t('shopping.addedByHand')}
                </Text>
                <Text as="span" variant="caption" className="ml-auto shrink-0 tabular-nums">
                  {kept}
                </Text>
                <IconButton
                  icon={X}
                  label={t('shopping.removeAddedByHand', { name })}
                  onClick={remove}
                  small
                />
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.li>
  );
};

export default ShoppingRow;
