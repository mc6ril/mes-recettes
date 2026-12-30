---
paths:
  - "src/ui/**"
  - "src/hooks/**"
  - "src/index.css"
  - "index.html"
---

# Interface

- Consulter le skill `modern-web-guidance` avant d'écrire du HTML, du CSS ou une interaction.
- `ui/pages` assemble. Un bloc relié aux données est un organisme. `atoms` et `molecules` ne connaissent pas les données.
- La logique sort du composant : une règle va dans le core, un enchaînement dans un hook, une phrase ou une mise en forme dans `ui/labels/`, avec son test.
- Partir des composants existants. Un motif répété trois fois entre dans `atoms/` ou `molecules/`.
- `Text` et `Title` pour les textes, `tokens.css`, `typography.ts` et `surfaces.ts` pour l'allure. Ne pas contourner le lint.
- Textes dans `ui/locales/fr.json`, une phrase entière par clé, lue par `t()`. « Tu », sans terme technique : ce que la personne peut faire, pas comment l'app fonctionne. Une clé ajoutée l'est dans toutes les langues : `npm run check:locales` nomme celles qui manquent.
- Unités en rem. Grilles avec `grid-cols-1` au départ. Une page ou une carte suit sa place (container queries), pas la largeur de l'écran.
- Tout se fait au clavier et au toucher ; une icône seule a un nom accessible.
- Vérifier en thème clair et sombre, sur téléphone et ordinateur.
