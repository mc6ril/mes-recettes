import { ChevronDown, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { ShoppingItem } from '@/core/courses/model';
import CheckMark from '@/ui/components/atoms/CheckMark';
import { cx } from '@/ui/design-system/cx';

type ShoppingRowProps = {
  item: ShoppingItem;
  /** Prénom de l'autre personne qui a coché, null si c'est soi. */
  checkedByOther: string | null;
  onToggle: (item: ShoppingItem) => void;
  onRemove: (extraId: string) => void;
};

const SIDE_BUTTON =
  'flex w-11 shrink-0 items-center justify-center self-stretch text-ink-muted hover:text-ink';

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
          <span className="flex flex-1 flex-wrap items-baseline gap-x-2">
            <span
              className={cx(
                'font-medium text-ink transition-colors',
                item.checked && 'text-ink-muted line-through',
              )}
            >
              {item.name}
            </span>
            {checkedByOther && (
              <span className="text-caption text-ink-muted">coché par {checkedByOther}</span>
            )}
          </span>
          <span className={cx('font-semibold text-ink tabular-nums', item.checked && 'text-ink-muted')}>
            {item.label}
          </span>
        </label>
        {extraId ? (
          <button
            type="button"
            aria-label={`Supprimer ${item.name}`}
            onClick={() => onRemove(extraId)}
            className={SIDE_BUTTON}
          >
            <X className="size-4" aria-hidden />
          </button>
        ) : (
          <button
            type="button"
            aria-label={`Recettes qui utilisent ${item.name}`}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className={SIDE_BUTTON}
          >
            <ChevronDown className={cx('size-4 transition-transform', open && 'rotate-180')} aria-hidden />
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden pl-9 text-caption text-ink-muted"
          >
            {item.sources.map(({ recipeId, title, label }, index) => (
              <li key={`${recipeId}-${index}`} className="flex justify-between gap-4 pr-11 pb-2">
                <span>{title}</span>
                <span className="shrink-0 tabular-nums">{label}</span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.li>
  );
};

export default ShoppingRow;
