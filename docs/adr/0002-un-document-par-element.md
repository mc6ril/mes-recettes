# 0002. Un document Firestore par élément

Statut : Acceptée · Date : 2026-12-23

## Contexte

Plusieurs personnes modifient les mêmes courses en même temps, parfois hors ligne. Le plan gratuit limite le nombre de lectures par jour.

## Décision

- Un document par recette, par recette choisie, par ajout et par coche.
- À l'ouverture, on ne lit que les recettes changées depuis la dernière fois. Une suppression laisse une marque.
- Un ancien format est converti à la lecture, sans migration de la base.

## Conséquences

- Deux personnes ne s'écrasent pas.
- Toute écriture d'une recette doit mettre à jour `updatedAt`, sinon les autres appareils ne la voient pas.
- Une nouvelle collection sous `households/{id}` s'ajoute à celles qu'efface `FirestoreHouseholds`.
- Le code doit toujours savoir lire les anciens formats.
