import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cx } from '@/ui/design-system/cx';
import { LINK_TEXT, TEXT_TONES, type TextTone } from '@/ui/design-system/typography';

type TextLinkProps = { children: ReactNode; tone?: TextTone; className?: string } & (
  | { to: string; onClick?: never }
  | { to?: never; onClick: () => void }
);

/** Lien dans un texte : vers une page (`to`) ou pour une action (`onClick`), même allure. */
const TextLink = ({ children, to, onClick, tone, className }: TextLinkProps) =>
  to === undefined ? (
    <button type="button" onClick={onClick} className={cx(LINK_TEXT, tone && TEXT_TONES[tone], className)}>
      {children}
    </button>
  ) : (
    <Link to={to} className={cx(LINK_TEXT, tone && TEXT_TONES[tone], className)}>
      {children}
    </Link>
  );

export default TextLink;
