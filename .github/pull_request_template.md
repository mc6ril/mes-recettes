Closes #<!-- numéro du ticket -->

## Quoi

<!-- Ce que change cette PR, en quelques lignes. -->

## Pourquoi

<!-- Le problème réglé ou le besoin couvert. -->

## Comment vérifier

<!-- Parcours à suivre dans l'app, données de test éventuelles. -->

## Captures

<!-- Avant / après si l'interface change. Pas de données personnelles réelles. -->

## Checklist

- [ ] La PR cible `main-dev` et ne porte qu'un seul ajout
- [ ] `npm run lint`, `npm run typecheck`, `npm test` et `npm run build` passent
- [ ] Règles ou adapters Firestore modifiés : `npm run test:emulator` passe
- [ ] Parcours critique modifié : `npm run test:e2e` passe
- [ ] Forme d'une recette modifiée : les recettes déjà enregistrées s'ouvrent toujours
- [ ] Décision prise : ajoutée à `docs/decisions-a-valider.md`
- [ ] `docs/` à jour si le comportement ou l'exploitation change
