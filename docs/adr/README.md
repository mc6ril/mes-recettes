# ADR

Un ADR (_Architecture Decision Record_) garde la trace d'un choix structurant : le contexte, la décision, ce qu'elle coûte.
Les règles du quotidien restent dans [decisions.md](../decisions.md), une ligne chacune.

| N°                                                | Décision                                        | Statut   |
| ------------------------------------------------- | ----------------------------------------------- | -------- |
| [0001](0001-architecture-hexagonale.md)           | Architecture hexagonale                         | Acceptée |
| [0002](0002-un-document-par-element.md)           | Un document Firestore par élément               | Acceptée |
| [0003](0003-calculer-plutot-qu-enregistrer.md)    | Calculer plutôt qu'enregistrer                  | Acceptée |
| [0004](0004-design-system-verifie-par-le-lint.md) | Design system vérifié par le lint               | Acceptée |
| [0005](0005-textes-dans-un-seul-fichier.md)       | Textes dans un seul fichier                     | Acceptée |
| [0006](0006-tester-la-logique.md)                 | Tester la logique, pas le rendu                 | Acceptée |
| [0007](0007-main-dev-et-release.md)               | `main-dev` pour travailler, `main` pour publier | Acceptée |
| [0008](0008-conventions-de-code.md)               | Conventions de code                             | Proposée |
| [0009](0009-regles-ia-dans-le-depot.md)           | Règles d'IA dans le dépôt                       | Proposée |
| [0010](0010-suivi-des-tickets.md)                 | Suivi des tickets dans le Kanban                | Proposée |
| [0011](0011-langue-fournie-au-core.md)            | Langue fournie au core                          | Acceptée |
| [0012](0012-un-dossier-du-core-par-sujet.md)      | Un dossier du core par sujet, sans boucle       | Acceptée |
| [0013](0013-ouvrir-sans-attendre-le-reseau.md)    | Ouvrir l'app sans attendre le réseau            | Proposée |

## En ajouter un

Seulement si le choix touche plusieurs dossiers ou coûterait cher à défaire. Sinon, une ligne dans [decisions-a-valider.md](../decisions-a-valider.md) suffit.

1. Copier [modele.md](modele.md) avec le numéro suivant, au statut « Proposée », et l'ajouter au tableau.
2. Cyril l'accepte en revue ; le statut change à ce moment-là.
3. Un ADR accepté ne se réécrit pas : un nouveau le remplace, et l'ancien passe à « Remplacée par NNNN ».
