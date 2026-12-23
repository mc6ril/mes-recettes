/**
 * Attente au démarrage. L'écran lui-même est dans index.html, pour s'afficher avant le code de l'app ;
 * il reste visible tant que ce composant est là (voir index.css).
 */
const StartLoader = () => (
  <div role="status" aria-label="Chargement des recettes" data-demarrage className="sr-only" />
);

export default StartLoader;
