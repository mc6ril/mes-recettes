import { motion } from 'motion/react';
import { useId } from 'react';
import { NavLink } from 'react-router';
import { CountBadge } from '@/ui/components/atoms/display/Badge';
import { cx } from '@/ui/design-system/cx';
import { ACTION_TEXT, TAB_TEXT } from '@/ui/design-system/typography';

export type SectionTab = { to: string; label: string; badge?: { count: number; label: string } };

type SectionTabsProps = { label: string; tabs: SectionTab[] };

const SectionTabs = ({ label, tabs }: SectionTabsProps) => {
  const underlineId = useId();
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-x-1">
        {tabs.map(({ to, label: tabLabel, badge }) => (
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
                      layoutId={underlineId}
                      className="absolute inset-x-3 bottom-0 h-0.75 bg-accent"
                    />
                  )}
                  {tabLabel}
                  {badge && <CountBadge {...badge} tone="accentSolid" />}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default SectionTabs;
