import type { ReactNode } from 'react';
import Brand from '@/ui/components/atoms/display/Brand';
import Torchon from '@/ui/components/atoms/display/Torchon';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';

/** Torchons suspendus : chacun annonce une catégorie. */
const HUNG = ['Desserts', 'Végétarien', 'Poisson', 'Pâtes', 'Apéro', 'Salades & bowls'];

type WelcomeLayoutProps = { title: string; text: string; children: ReactNode; footer?: ReactNode };

/** Écrans avant l'accès aux recettes : connexion, création du foyer, invitation. */
const WelcomeLayout = ({ title, text, children, footer }: WelcomeLayoutProps) => (
  <div className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[1.1fr_1fr] lg:grid-rows-1">
    <div
      aria-hidden
      className="grid h-28 grid-cols-6 gap-2 overflow-hidden px-3 lg:h-auto lg:grid-cols-3 lg:gap-5 lg:px-8"
    >
      {HUNG.map((category, index) => (
        <Torchon
          key={category}
          category={category}
          seed={`${category}-accueil`}
          className={index % 2 === 0 ? 'h-24 lg:h-[92%]' : 'h-20 lg:h-[78%]'}
        />
      ))}
    </div>
    <main className="flex items-start justify-center px-5 py-8 lg:items-center">
      <div className="flex w-full max-w-sm flex-col gap-7">
        <Brand />
        <header className="flex flex-col gap-2">
          <Title level={1} size="headline">
            {title}
          </Title>
          <Text>{text}</Text>
        </header>
        {children}
        {footer && (
          <Text variant="muted" as="div">
            {footer}
          </Text>
        )}
      </div>
    </main>
  </div>
);

export default WelcomeLayout;
