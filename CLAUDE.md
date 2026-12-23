# Règles pour Claude

- Lire `docs/decisions.md` avant de coder ; ce sont les règles du projet.
- Nouvelle décision en conversation : l'ajouter à `docs/decisions-a-valider.md`, jamais directement à `docs/decisions.md`. La passer dans `decisions.md` seulement sur validation explicite, dans une conversation dédiée.
- Répondre et écrire (code, commits, PR, docs) en français.
- GitHub : compte `mc6ril` uniquement, jamais `cyrill-blip`. Une branche par ajout, partie de `main-dev`, PR vers `main-dev`. Jamais de commit direct sur `main` ni `main-dev`.
- TDD : test rouge, code, test vert.
- Avant une PR : `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` ; `npm run test:emulator` et `npm run test:e2e` si Firestore ou un parcours change.
- Interface web : consulter le skill `modern-web-guidance` avant d'écrire du HTML, du CSS ou une interaction.
- Données fictives uniquement (« Jean D. »). `recettes.json` et `private/` contiennent des données personnelles : jamais dans le dépôt, les tests ou les captures.
- Docs : le minimum de mots, le pourquoi plutôt que des exemples.
