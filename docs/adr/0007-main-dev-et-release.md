# 0007. `main-dev` pour travailler, `main` pour publier

Statut : Acceptée · Date : 2026-12-23

## Contexte

On doit savoir à tout moment ce qui est en ligne, et pouvoir annuler un ajout seul.

## Décision

- Une branche par ajout, partie de `main-dev`, puis une PR vers `main-dev`. La CI doit être verte.
- `main` n'avance que par le workflow Release, qui déploie.

## Conséquences

- Ce qui est sur `main` est en ligne.
- Fusionner une PR ne met rien en ligne : il faut lancer une release.
