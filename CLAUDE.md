# Règles pour Claude

Les mêmes pour tous ceux qui travaillent sur ce projet. Elles passent avant les règles personnelles de chacun (langue, style de code, commits), sauf si celles-ci sont plus prudentes.

- Lire `docs/decisions.md` avant de coder ; ce sont les règles du projet. Les choix structurants sont dans `docs/adr/`.
- Conventions de code, de tests et d'interface : `.claude/rules/`. Lire celles qui concernent les fichiers à créer.
- Pour un ajout : skill `nouvel-ajout`. Avant une PR : skill `preparer-pr`. Pour un choix structurant : skill `nouvel-adr`.
- Nouvelle décision en conversation : l'ajouter à `docs/decisions-a-valider.md`, jamais directement à `docs/decisions.md`. La passer dans `decisions.md` seulement sur validation explicite de Cyril, dans une conversation dédiée.
- Répondre et écrire (code, commits, PR, docs) en français ; les noms dans le code sont en anglais.
- GitHub : chacun son compte personnel. Pour Cyril, `mc6ril` uniquement, jamais `cyrill-blip`. Une branche par ajout, partie de `main-dev`, PR vers `main-dev`. Jamais de commit direct sur `main` ni `main-dev`. Seul Cyril fusionne et publie.
- Demander avant de commiter, de pousser ou d'ouvrir une PR. Pas de signature d'IA dans les commits ni les PR.
- Kanban : un ajout = un ticket. Le passer dans « In progress » avant de coder, mettre `Closes #N` dans la PR (`docs/adr/0010-suivi-des-tickets.md`). Sans accès au Kanban, demander à la personne de déplacer le ticket.
- TDD : test rouge, code, test vert.
- Avant une PR : `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` ; `npm run test:emulator` et `npm run test:e2e` si Firestore ou un parcours change.
- Essayer l'app avec `npm run dev:emulator` ; `npm run dev` écrit dans la vraie base.
- Interface web : consulter le skill `modern-web-guidance` avant d'écrire du HTML, du CSS ou une interaction.
- Données fictives uniquement (« Jean D. »). `recettes.json` et `private/` contiennent des données personnelles : jamais dans le dépôt, les tests ou les captures.
- Docs : le minimum de mots, le pourquoi plutôt que des exemples.
