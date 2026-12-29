# 0003. Calculer plutôt qu'enregistrer

Statut : Acceptée · Date : 2026-12-23

## Contexte

La liste de courses et les apports dépendent des recettes, des portions et de la table nutritionnelle. Enregistrés, ils deviendraient faux dès qu'une source change.

## Décision

Ce qui se déduit d'autres données est calculé dans le `core`, jamais enregistré.

## Conséquences

- Corriger une source corrige toutes les recettes, sans migration.
- Le calcul se refait à l'affichage : il doit rester rapide.
