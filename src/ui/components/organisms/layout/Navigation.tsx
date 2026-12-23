import { BookOpen, House, type LucideIcon, ShoppingBasket } from 'lucide-react';
import { motion } from 'motion/react';
import { NavLink } from 'react-router';
import { useShoppingList } from '@/hooks/useKitchen';
import { cx } from '@/ui/design-system/cx';
import { paths } from '@/ui/routing/paths';

const TABS: { to: string; label: string; icon: LucideIcon }[] = [
  { to: paths.recipes, label: 'Recettes', icon: BookOpen },
  { to: paths.shopping, label: 'Courses', icon: ShoppingBasket },
  { to: paths.household, label: 'Foyer', icon: House },
];

type RemainingProps = { count: number; className?: string };

/** Articles encore à prendre ; rebondit quand le nombre change, même depuis un autre téléphone. */
const Remaining = ({ count, className }: RemainingProps) =>
  count === 0 ? null : (
    <motion.span
      key={count}
      initial={{ scale: 1.4 }}
      animate={{ scale: 1 }}
      className={cx(
        'flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[0.6875rem] font-bold text-inverse tabular-nums',
        className,
      )}
    >
      {count}
      <span className="sr-only"> articles restants</span>
    </motion.span>
  );

type NavigationProps = { placement: 'top' | 'bottom' };

/** Mêmes onglets en haut sur ordinateur et en bas sur téléphone, à portée de pouce. */
const Navigation = ({ placement }: NavigationProps) => {
  const { total, done } = useShoppingList();
  const left = total - done;
  const bottom = placement === 'bottom';
  return (
    <nav
      aria-label="Navigation principale"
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
                  'relative flex items-center justify-center font-medium',
                  bottom ? 'h-16 flex-col gap-0.5 text-caption' : 'h-11 gap-2 rounded-md px-4',
                  isActive ? 'text-accent' : 'text-ink-muted hover:text-ink',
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
                  <span className="relative">
                    <Icon className="size-5.5" aria-hidden />
                    {bottom && to === paths.shopping && (
                      <Remaining count={left} className="absolute -top-2 -right-3" />
                    )}
                  </span>
                  {label}
                  {!bottom && to === paths.shopping && <Remaining count={left} />}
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
