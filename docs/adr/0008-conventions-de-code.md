# 0008. Conventions de code

Statut : Proposée · Date : 2026-12-29

## Contexte

Le code suit des conventions régulières, écrites nulle part dans le dépôt. Une autre personne, ou son IA, ne pouvait que les deviner.

## Décision

Décrire les conventions que le code suit déjà, dans [.claude/rules/](../../.claude/rules/) : `code.md`, `tests.md` et `interface.md`. Claude les charge quand il ouvre un fichier concerné ; elles se lisent aussi sans IA.

## Conséquences

- Une seule source, pour les personnes et pour l'IA.
- Une convention qui change se modifie là, dans la même PR que le code.
