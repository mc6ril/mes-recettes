import { useLoading } from '@/hooks/app/useLoading';

/**
 * Attente au démarrage. L'écran lui-même est dans index.html, pour s'afficher avant le code de l'app ;
 * il reste visible tant que ce composant est là (voir index.css).
 */
const StartLoader = () => {
  useLoading(true, 'page');
  return <div data-demarrage hidden />;
};

export default StartLoader;
