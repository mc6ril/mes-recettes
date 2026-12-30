import { BookOpen, CalendarDays, House, type LucideIcon, ShoppingBasket } from 'lucide-react';
import { motion } from 'motion/react';
import { NavLink, useLocation } from 'react-router';
import { useFriendRequests } from '@/hooks/household/useFriendRequests';
import { useShoppingList } from '@/hooks/shopping/useShoppingList';
import { CountBadge } from '@/ui/components/atoms/display/Badge';
import { cx } from '@/ui/design-system/cx';
import { ACTION_TEXT, ACTION_TEXT_SMALL, TAB_TEXT } from '@/ui/design-system/typography';
import { type TextKey, t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const TABS: { to: string; label: TextKey; icon: LucideIcon }[] = [
  { to: paths.recipes, label: 'navigation.recipes', icon: BookOpen },
  { to: paths.week, label: 'navigation.week', icon: CalendarDays },
  { to: paths.shopping, label: 'navigation.shopping', icon: ShoppingBasket },
  { to: paths.household, label: 'navigation.household', icon: House },
];

type NavigationProps = { placement: 'top' | 'bottom' };

/** Mêmes onglets en haut sur ordinateur et en bas sur téléphone, à portée de pouce. */
const Navigation = ({ placement }: NavigationProps) => {
  const { pathname } = useLocation();
  const { total, done } = useShoppingList();
  const { received } = useFriendRequests();
  const left = total - done;
  const badges: Partial<Record<string, { count: number; label: string }>> = {
    [paths.shopping]: { count: left, label: t('navigation.itemsLeft', { count: left }) },
    [paths.household]: {
      count: received.length,
      label: t('household.requests.pending', { count: received.length }),
    },
  };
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
        {TABS.map(({ to, label, icon: Icon }) => {
          const badge = badges[to];
          const holdsPage = to === paths.recipes && pathname === paths.ingredients;
          return (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                end={to === paths.recipes}
                className={({ isActive }) =>
                  cx(
                    'relative flex items-center justify-center',
                    bottom ? 'h-16 flex-col gap-0.5' : 'h-11 gap-2 rounded-md px-4',
                    bottom ? ACTION_TEXT_SMALL : ACTION_TEXT,
                    isActive || holdsPage ? TAB_TEXT.active : TAB_TEXT.idle,
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {(isActive || holdsPage) && (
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
                      {bottom && badge && (
                        <CountBadge {...badge} tone="accentSolid" className="absolute -top-2 -right-3" />
                      )}
                    </div>
                    {t(label)}
                    {!bottom && badge && <CountBadge {...badge} tone="accentSolid" />}
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default Navigation;
