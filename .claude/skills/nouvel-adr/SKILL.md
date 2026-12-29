---
name: nouvel-adr
description: Écrire un ADR (trace d'un choix d'architecture) dans Mes recettes. À utiliser quand un choix touche plusieurs dossiers, ajoute une dépendance importante ou coûterait cher à défaire.
---

# Nouvel ADR

1. Vérifier dans `docs/adr/README.md` qu'un ADR est justifié et qu'aucun ne couvre déjà le sujet. Sinon, une ligne dans `docs/decisions-a-valider.md`.
2. Copier `docs/adr/modele.md` en `docs/adr/NNNN-titre-court.md`, numéro suivant, statut « Proposée ».
3. Une page au plus. N'écrire que des raisons réelles : si le pourquoi manque, le demander, ne pas l'inventer.
4. L'ajouter au tableau de `docs/adr/README.md`.

Seul Cyril passe un ADR à « Acceptée ». Un ADR accepté se remplace, il ne se réécrit pas.
