---
name: nouvel-ajout
description: Démarrer une fonctionnalité ou une correction dans Mes recettes, du besoin au code testé. À utiliser quand on demande d'ajouter, de changer ou de corriger un comportement de l'app.
---

# Nouvel ajout

1. **Comprendre.** Lire `docs/decisions.md`, `docs/decisions-a-valider.md` et les ADR concernés (`docs/adr/`). Reformuler le besoin en une phrase, lister les règles métier et les cas limites. S'il reste un choix de produit, le demander. Si la demande contredit une décision, le dire avant de coder.
2. **Découper.** Un ajout = une branche = une PR. Trop gros pour être relu d'un coup : proposer un découpage.
3. **Prendre le ticket.** Le retrouver, ou proposer de le créer, puis le passer dans « In progress » (`docs/adr/0010-suivi-des-tickets.md`). Sans accès au Kanban, demander à la personne de le faire. Une idée ou un bug hors sujet : proposer un ticket dans « Backlog », ne pas le traiter ici.
4. **Créer la branche** depuis `main-dev` à jour, préfixe `feat/`, `fix/`, `docs/` ou `chore/`. Depuis un fork, le mettre à jour d'abord. S'il y a des changements en cours, demander.
5. **Annoncer le plan** en quelques lignes : fichiers touchés, tests prévus. Attendre l'accord si plusieurs dossiers changent.
6. **Coder en TDD**, du core vers l'interface : test rouge, code, test vert ; puis adapter, container, hook, composant, textes.
7. **Essayer** avec `npm run dev:emulator`, jamais sur la vraie base.
8. **Noter** toute décision prise dans `docs/decisions-a-valider.md`, avec son pourquoi.
9. Finir avec le skill `preparer-pr`.

Si la personne débute, expliquer chaque étape en une phrase simple et définir les termes techniques. Elle doit pouvoir expliquer sa PR.
