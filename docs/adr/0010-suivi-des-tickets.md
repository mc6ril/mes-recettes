# 0010. Suivi des tickets dans le Kanban

Statut : Proposée · Date : 2026-12-29

## Contexte

À plusieurs, chacun doit voir ce qui est à prendre, en cours ou à relire. Un Kanban que personne ne met à jour trompe plus qu'il n'aide.

## Décision

Un ajout = un ticket = une PR. Le ticket change de colonne dès que son état change.

| Colonne     | Quand                                        | Qui déplace                         |
| ----------- | -------------------------------------------- | ----------------------------------- |
| Backlog     | Idée ou bug pas encore traité                | Automatique, à l'ajout au Kanban    |
| Ready       | Ticket assez clair pour être pris            | Cyril                               |
| In progress | Ticket pris, avant la première ligne de code | La personne qui le prend, ou son IA |
| In review   | PR ouverte et liée au ticket                 | Automatique                         |
| Done        | PR fusionnée dans `main-dev`                 | Automatique                         |

- La PR contient `Closes #N` : ce lien permet les deux derniers déplacements. La fusion ferme le ticket.
- Des corrections demandées en revue laissent le ticket dans « In review ».
- Une PR fermée sans fusion : le ticket retourne dans « Backlog », à la main.
- Les automatismes sont ceux du Kanban GitHub (« Workflows »), pas la CI. Le jeton de la CI n'a pas accès aux Kanbans : il faudrait un jeton personnel en secret, que les PR venues d'un fork ne reçoivent pas.

## Conséquences

- Une fois le ticket prêt, un seul déplacement à la main dans le cas courant.
- « Done » veut dire fusionné, pas en ligne : la mise en ligne attend une release ([0007](0007-main-dev-et-release.md)).
- Sans `Closes #N`, le ticket reste bloqué : la commande `preparer-pr` et le modèle de PR le rappellent.
- Ces réglages vivent dans GitHub, pas dans le dépôt : ils sont décrits dans [exploitation.md](../exploitation.md).
