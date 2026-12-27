import { motion } from 'motion/react';
import { NavLink } from 'react-router';
import { useFriendRequests } from '@/hooks/household/useFriendRequests';
import { CountBadge } from '@/ui/components/atoms/display/Badge';
import { cx } from '@/ui/design-system/cx';
import { ACTION_TEXT, TAB_TEXT } from '@/ui/design-system/typography';
import { type TextKey, t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const TABS: { to: string; label: TextKey }[] = [
  { to: paths.household, label: 'household.tabs.members' },
  { to: paths.friends, label: 'household.tabs.friends' },
  { to: paths.book, label: 'household.tabs.book' },
  { to: paths.settings, label: 'household.tabs.settings' },
];

const HouseholdTabs = () => {
  const { received } = useFriendRequests();
  return (
    <nav aria-label={t('household.tabs.label')}>
      <ul className="flex flex-wrap gap-x-1">
        {TABS.map(({ to, label }) => (
          <li key={to} className="max-sm:grow">
            <NavLink
              to={to}
              end
              className={({ isActive }) =>
                cx(
                  'relative flex h-12 items-center justify-center gap-2 px-3 sm:px-4',
                  ACTION_TEXT,
                  isActive ? TAB_TEXT.active : TAB_TEXT.idle,
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="household-tab"
                      className="absolute inset-x-3 bottom-0 h-0.75 bg-accent"
                    />
                  )}
                  {t(label)}
                  {to === paths.friends && (
                    <CountBadge
                      count={received.length}
                      tone="accentSolid"
                      label={t('household.requests.pending', { count: received.length })}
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

export default HouseholdTabs;
