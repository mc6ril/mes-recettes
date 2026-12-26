import { BookOpen, Carrot, House, type LucideIcon, ShoppingBasket } from 'lucide-react';
import { motion } from 'motion/react';
import { NavLink } from 'react-router';
import { useShoppingList } from '@/hooks/app/useKitchen';
import { CountBadge } from '@/ui/components/atoms/display/Badge';
import { cx } from '@/ui/design-system/cx';
import { ACTION_TEXT, ACTION_TEXT_SMALL, TAB_TEXT } from '@/ui/design-system/typography';
import { type TextKey, t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const TABS: { to: string; label: TextKey; icon: LucideIcon }[] = [
  { to: paths.recipes, label: 'navigation.recipes', icon: BookOpen },
  { to: paths.shopping, label: 'navigation.shopping', icon: ShoppingBasket },
  { to: paths.ingredients, label: 'navigation.ingredients', icon: Carrot },
  { to: paths.household, label: 'navigation.household', icon: House },
];

type NavigationProps = { placement: 'top' | 'bottom' };

/** Mêmes onglets en haut sur ordinateur et en bas sur téléphone, à portée de pouce. */
const Navigation = ({ placement }: NavigationProps) => {
  const { total, done } = useShoppingList();
  const left = total - done;
  const bottom = placement === 'bottom';
  return (
    <nav
      aria-label={t('navigation.label')}
      className={
        bottom
          ? 'fixed inset-x-0 bottom-0 z-30 border-t bg-surface pb-[env(safe-area-inset-bottom)] md:hidden'
          : 'hidden md:block'
      }
    >
      <ul className={bottom ? 'flex' : 'flex gap-1'}>
        {TABS.map(({ to, label, icon: Icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={to === paths.recipes}
              className={({ isActive }) =>
                cx(
                  'relative flex items-center justify-center',
                  bottom ? 'h-16 flex-col gap-0.5' : 'h-11 gap-2 rounded-md px-4',
                  bottom ? ACTION_TEXT_SMALL : ACTION_TEXT,
                  isActive ? TAB_TEXT.active : TAB_TEXT.idle,
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId={`tab-${placement}`}
                      className={cx(
                        'absolute bg-accent',
                        bottom ? 'inset-x-6 top-0 h-0.75' : 'inset-x-4 bottom-0 h-0.75',
                      )}
                    />
                  )}
                  <div className="relative">
                    <Icon className="size-5.5" aria-hidden />
                    {bottom && to === paths.shopping && (
                      <CountBadge
                        count={left}
                        tone="accentSolid"
                        label={t('navigation.itemsLeft', { count: left })}
                        className="absolute -top-2 -right-3"
                      />
                    )}
                  </div>
                  {t(label)}
                  {!bottom && to === paths.shopping && (
                    <CountBadge
                      count={left}
                      tone="accentSolid"
                      label={t('navigation.itemsLeft', { count: left })}
                    />
                  )}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Navigation;
