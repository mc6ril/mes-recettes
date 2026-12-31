---
paths:
  - "tests/**"
  - "src/core/**/*.ts"
  - "src/adapters/**/*.ts"
  - "src/ui/labels/**/*.ts"
  - "firestore.rules"
---

# Tests

- Écrire le test d'abord et le voir échouer, puis le minimum de code. Un bug se corrige de la même façon.
- `tests/core/` reprend les dossiers de `src/core/`, `tests/adapters/` ceux des adapters qui se testent sans Firebase ; `tests/ui/` pour les libellés et les langues, `tests/architecture/` pour les règles de rangement, `tests/emulator/` pour les règles Firestore et les adapters, `tests/e2e/` pour les parcours critiques. Pas de test du rendu.
- Titre en français qui énonce la règle : « compte par portion, pas pour toute la recette ».
- Réutiliser `tests/support/fixtures.ts` et `fakes.ts`. Un test ne précise que ce qui compte pour lui.
- Faux adapters (stubs) passés en paramètre, pas de `vi.mock`. Un test du core n'importe aucun adapter.
- Vérifier ce que voit l'appelant, pas le détail interne.
- Règle Firestore : tester l'accès permis et l'accès refusé.
- Données fictives uniquement (« Jean D. », `jean.d@exemple.fr`).
- Un test qui échoue ne se modifie pas pour passer : comprendre d'abord si c'est le code ou la règle qui a changé.
