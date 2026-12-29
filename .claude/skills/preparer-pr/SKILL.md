---
name: preparer-pr
description: Vérifier une branche de Mes recettes et préparer sa PR vers main-dev. À utiliser quand le code est prêt, ou quand on demande de commiter, de pousser ou d'ouvrir une PR.
---

# Préparer une PR

1. **Relire le diff** contre `main-dev` (`git diff main-dev...HEAD`, plus les changements non commités) : un seul ajout, règles de `.claude/rules/` suivies, rien d'inutile.
2. **Chercher ce qui ne doit pas sortir** : données personnelles, `recettes.json`, `private/`, `.env.local`, clés. Le dépôt est public.
3. **Lancer** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Ajouter `npm run test:emulator` et `npm run test:e2e` si Firestore ou un parcours change. Un échec se corrige ou se signale, il ne se cache pas.
4. **Mettre à jour les docs** touchées et `docs/decisions-a-valider.md`.
5. **Demander l'accord** avant de commiter, de pousser et d'ouvrir la PR.
6. **Commiter** en français : un verbe à l'infinitif et ce qui change pour l'utilisateur (« Filtrer par amis, protéines et batch cooking »). Une idée par commit.
7. **Ouvrir la PR** vers `main-dev` de `mc6ril/mes-recettes`, en remplissant `.github/pull_request_template.md`. Mettre `Closes #N` avec le numéro du ticket. Ne cocher que ce qui a été fait.
8. **Vérifier le Kanban** : le ticket est passé dans « In review ». Sinon, le déplacer ou le signaler.

Après une revue : un nouveau commit par retour, sans réécrire l'historique. Ne jamais fusionner : c'est Cyril qui le fait.
