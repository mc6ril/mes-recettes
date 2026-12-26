import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cx } from '@/ui/design-system/cx';
import { LINK_TEXT, TEXT_TONES, type TextTone } from '@/ui/design-system/typography';

type TextLinkProps = { children: ReactNode; tone?: TextTone; className?: string } & (
  | { to: string; onClick?: never; href?: never }
  | { to?: never; onClick: () => void; href?: never }
  | { to?: never; onClick?: never; href: string }
);

/** Lien dans un texte : page de l'app (`to`), autre site (`href`) ou action (`onClick`), même allure. */
const TextLink = ({ children, to, href, onClick, tone, className }: TextLinkProps) => {
  if (href !== undefined) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={cx(LINK_TEXT, tone && TEXT_TONES[tone], className)}
      >
        {children}
      </a>
    );
  }
  return to === undefined ? (
    <button type="button" onClick={onClick} className={cx(LINK_TEXT, tone && TEXT_TONES[tone], className)}>
      {children}
    </button>
  ) : (
    <Link to={to} className={cx(LINK_TEXT, tone && TEXT_TONES[tone], className)}>
      {children}
    </Link>
  );
};

export default TextLink;
