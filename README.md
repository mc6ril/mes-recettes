# Mes recettes

Le carnet de recettes du foyer et sa liste de courses, partagés en temps réel.

- **Recettes** : recherche par titre ou ingrédient, filtres (saison, catégorie, temps), portions ajustables, variantes, notes, mode cuisine avec minuteurs.
- **Courses** : ingrédients des recettes choisies additionnés et rangés par rayon ; chacun coche depuis son téléphone, même hors ligne.
- **Semaine** : les recettes choisies restent après les courses ; on les répartit par jour, cette semaine ou la suivante, au midi, au goûter ou au soir.
- **Ingrédients**, dans Recettes : calories, protéines, glucides et lipides de chacun ; chaque recette affiche ses apports par portion. Source : [table Ciqual 2025](https://doi.org/10.5281/zenodo.17550133), Anses, licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr), valeurs arrondies.
- **Foyer** : un compte par personne, invitation par lien à usage unique ; mot de passe et suppression du compte dans Réglages.
- **Foyers amis** : par e-mail ou par lien ; chacun voit les recettes créées par l'autre, sauf celles gardées pour soi.
- **Partage par lien** : une recette au choix, lisible sans compte, à ajouter à son carnet.
- **App installable** : depuis Foyer → Réglages, sur téléphone et ordinateur ; s'ouvre même hors ligne.

React, TypeScript, Tailwind, Motion, Firebase (Auth et Firestore).

## Documentation

- [Décisions](docs/decisions.md) : ce qui a été décidé, et pourquoi.
- [Décisions à valider](docs/decisions-a-valider.md) : prises en conversation, pas encore relues.
- [ADR](docs/adr/README.md) : les choix structurants et leur contexte.
- [Contribuer](CONTRIBUTING.md) : proposer un changement, pas à pas.
- [Exploitation](docs/exploitation.md) : installer, lancer, configurer Firebase, déployer.
- [Pistes d'amélioration](docs/pistes-amelioration.md) : l'état des lieux et la suite.
- [Sécurité](SECURITY.md) : signaler une faille.
