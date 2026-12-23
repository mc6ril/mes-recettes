import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cx } from '@/ui/design-system/cx';
import { ACTION_TEXT } from '@/ui/design-system/typography';

type BackLinkProps = { to: string; children: ReactNode; className?: string };

/** Retour vers la page parente, posé sur un visuel. */
const BackLink = ({ to, children, className }: BackLinkProps) => (
  <Link
    to={to}
    className={cx(
      'inline-flex h-11 items-center gap-1 rounded-full bg-surface pr-4 pl-2.5 text-ink shadow-sm',
      ACTION_TEXT,
      className,
    )}
  >
    <ChevronLeft className="size-5" aria-hidden />
    {children}
  </Link>
);

export default BackLink;
