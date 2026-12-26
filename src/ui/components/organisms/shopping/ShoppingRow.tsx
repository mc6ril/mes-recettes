import { ChevronDown, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { ShoppingItem } from '@/core/courses/model';
import IconButton from '@/ui/components/atoms/action/IconButton';
import CheckMark from '@/ui/components/atoms/form/CheckMark';
import Text from '@/ui/components/atoms/text/Text';
import { t } from '@/ui/locales/t';

type ShoppingRowProps = {
  item: ShoppingItem;
  /** Prénom de l'autre personne qui a coché, null si c'est soi. */
  checkedByOther: string | null;
  onToggle: (item: ShoppingItem) => void;
  onRemove: (extraId: string) => void;
};

/** Article à acheter : toute la ligne se coche, la flèche montre de quelles recettes il vient. */
const ShoppingRow = ({ item, checkedByOther, onToggle, onRemove }: ShoppingRowProps) => {
  const [open, setOpen] = useState(false);
  const { extraId } = item;
  return (
    <motion.li layout="position" className="border-b last:border-0">
      <div className="flex items-center">
        <label className="flex min-h-13 flex-1 cursor-pointer items-center gap-3 rounded-sm py-2 has-focus-visible:outline-2 has-focus-visible:outline-accent">
          <input
            type="checkbox"
            checked={item.checked}
            onChange={() => onToggle(item)}
            aria-label={[item.name, item.label].filter(Boolean).join(', ')}
            className="sr-only"
          />
          <CheckMark checked={item.checked} />
          <Text as="span" variant="inherit" className="flex flex-1 flex-wrap items-baseline gap-x-2">
            <Text
              as="span"
              variant="label"
              tone={item.checked ? 'muted' : undefined}
              className={item.checked ? 'line-through' : undefined}
            >
              {item.name}
            </Text>
            {checkedByOther && (
              <Text as="span" variant="caption">
                {t('shopping.checkedBy', { name: checkedByOther })}
              </Text>
            )}
          </Text>
          <Text as="span" variant="value" tone={item.checked ? 'muted' : undefined}>
            {item.label}
          </Text>
        </label>
        {extraId ? (
          <IconButton
            icon={X}
            label={t('shopping.removeItem', { name: item.name })}
            onClick={() => onRemove(extraId)}
            small
          />
        ) : (
          <IconButton
            icon={ChevronDown}
            label={t('shopping.recipesUsing', { name: item.name })}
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
            {item.sources.map(({ recipeId, title, label }, index) => (
              <li key={`${recipeId}-${index}`} className="flex justify-between gap-4 pr-11 pb-2">
                <Text as="span" variant="caption">
                  {title}
                </Text>
                <Text as="span" variant="caption" className="shrink-0 tabular-nums">
                  {label}
                </Text>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.li>
  );
};

export default ShoppingRow;
