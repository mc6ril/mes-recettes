# 0009. Règles d'IA dans le dépôt

Statut : Proposée · Date : 2026-12-29

## Contexte

Plusieurs personnes travaillent avec Claude, chacune avec ses réglages personnels. Le même travail donnerait des résultats différents.

## Décision

- `CLAUDE.md`, `.claude/rules/` et `.claude/skills/` sont versionnés : chacun les reçoit en clonant le dépôt.
- Ils passent avant les règles personnelles, sauf si elles sont plus prudentes (demander avant un commit, par exemple).
- Chacun contribue depuis son compte GitHub personnel. Hors Cyril, on passe par un fork (sa propre copie du dépôt) : Cyril relit et fusionne.

## Conséquences

- Une règle d'IA se relit en PR, comme du code.
- Rien de personnel ni de secret dans ces fichiers : le dépôt est public.
- Un fork ne donne aucun droit sur le dépôt ni sur ses secrets.
