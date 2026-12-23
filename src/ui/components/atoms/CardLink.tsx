import type { ReactNode } from 'react';

type CardLinkProps = { href: string; onOpen: () => void; children: ReactNode };

/** Titre d'une carte dont toute la surface ouvre la page ; l'ouverture dans un onglet reste possible. */
const CardLink = ({ href, onOpen, children }: CardLinkProps) => (
  <a
    href={href}
    className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4"
    onClick={(event) => {
      if (!event.metaKey && !event.ctrlKey && !event.shiftKey) {
        event.preventDefault();
        onOpen();
      }
    }}
  >
    {children}
  </a>
);

export default CardLink;
