# État des lieux et pistes

État au 27/12/2026, version 0.14.0. Recettes, courses en temps réel, semaine, variantes et apports, carnet commun, foyers amis, gestion du compte.

Légende : **Effort** S (< ½ journée), M (1 à 2 jours). **Priorité** 1 = à faire en premier. Une piste faite ou écartée est retirée d'ici.

## 1. Données et sécurité

| #   | Piste                                    | Constat                                                                                                                        | Proposition                                                               | Effort | Priorité |
| --- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- | ------ | -------- |
| D3  | Version des données                      | Aucun numéro de version sur les recettes. La conversion à la lecture a suffi jusqu'ici.                                        | `schemaVersion` et migrations, le jour où une conversion ne suffira plus. | M      | 3        |
| D5  | Liens d'invitation après une suppression | Un lien déjà créé reste dans la base, avec le nom du foyer, quand le compte est supprimé.                                      | Les effacer avec le compte.                                               | S      | 2        |
| D6  | Supprimer un compte sans foyer           | Réglages n'est accessible qu'avec un foyer : il faut en créer un pour supprimer son compte.                                    | Proposer la suppression sur l'écran de création du foyer.                 | S      | 2        |
| D7  | Alertes Dependabot sur `minimatch`       | Amené par `firebase-tools` (tests et publication), absent de l'app. Forcer la version corrigée casse sa recherche de fichiers. | Attendre une mise à jour de `firebase-tools`.                             | S      | 3        |

## 2. Code

| #   | Piste              | Constat                                                                                                                                                 | Proposition                                                                          | Effort | Priorité |
| --- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------ | -------- |
| C1  | Règles responsive  | Trois grilles sans `grid-cols-1` de base ; plusieurs blocs (fiche, formulaire, courses, grille de recettes) suivent la largeur de l'écran, pas la leur. | Conteneurs et seuils `@…` dans les pages et cartes, comme les filtres et la semaine. | S      | 2        |
| C3  | Code non utilisé   | Le renommage du foyer (`rename`) ne sert nulle part.                                                                                                    | Le brancher dans Foyer.                                                              | S      | 2        |
| C4  | Erreurs invisibles | Une erreur imprévue affiche une page de secours, mais personne n'est prévenu.                                                                           | Garder les dernières erreurs dans Foyer, à copier.                                   | S      | 3        |

## 3. Fonctionnalités

| #   | Fonctionnalité                    | Besoin                                                                                      | Proposition                                                                                                     | Effort | Priorité |
| --- | --------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------ | -------- |
| F1  | Invitation d'un membre en attente | Rien n'indique qu'un lien pour rejoindre le foyer attend encore. Fait pour les foyers amis. | Ligne « Invitation envoyée, valable jusqu'au… », avec annulation.                                               | S      | 2        |
| F5  | Prévoir une recette deux fois     | La placer un autre jour la retire du premier.                                               | « Prévoir une autre fois » ajoute une carte, avec ses portions ; l'app demande s'il faut compléter les courses. | M      | 2        |
| F4  | Photos                            | Pas de photo des plats ; Firebase Storage demande le plan payant.                           | À décider.                                                                                                      | M      | 3        |
| F6  | « J'aime »                        | À deux ou trois foyers, un classement ne dit rien.                                          | Un par personne, quand il y aura plus de foyers.                                                                | M      | 3        |
