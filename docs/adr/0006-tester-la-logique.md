# 0006. Tester la logique, pas le rendu

Statut : Acceptée · Date : 2026-12-23

## Contexte

Le rendu change souvent. Les bugs coûteux sont dans la logique et les droits d'accès.

## Décision

- TDD : test rouge, code, test vert.
- `tests/core` et `tests/ui` : règles métier et libellés, avec de faux adapters.
- `tests/adapters` : formats enregistrés et fichiers, sans Firebase.
- `tests/emulator` : règles Firestore et adapters, sur l'émulateur.
- `tests/e2e` : parcours critiques seulement, sur ordinateur et téléphone.
- Pas de test du rendu des composants.

## Conséquences

- Les tests résistent aux changements d'interface.
- Un changement visuel se vérifie à l'œil, captures à l'appui dans la PR.
