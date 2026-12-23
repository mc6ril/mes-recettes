# État des lieux et pistes

État au 23/12/2026, version 0.1. L'app est utilisée à deux : recettes, courses en temps réel, notes, mode cuisine.

Légende : **Effort** S (< ½ journée), M (1 à 2 jours). **Priorité** 1 = à faire en premier.

## 1. Données et sécurité

| #   | Piste                 | Constat                                                                                             | Proposition                                                   | Effort | Priorité |
| --- | --------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------ | -------- |
| D1  | Export des recettes   | Plan Spark : la base n'est pas sauvegardée. Ce qui est ajouté depuis l'import n'existe qu'en ligne. | Bouton « Exporter » dans Foyer, au format que l'import relit. | S      | 1        |
| D2  | Inscriptions ouvertes | N'importe qui peut créer un compte et consommer le quota gratuit. Il ne voit pas nos recettes.      | Fermer la création de comptes dans la console Firebase.       | S      | 1        |
| D3  | Version des données   | Aucun numéro de version sur les recettes : un changement de forme casserait les anciennes fiches.   | `schemaVersion` et migrations, comme « Mes finances ».        | M      | 2        |
| D4  | Suppression de compte | Impossible depuis l'app.                                                                            | Reprendre le parcours de « Mes finances ».                    | M      | 3        |

## 2. Code

| #   | Piste                | Constat                                                                                                           | Proposition                                                | Effort | Priorité |
| --- | -------------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ------ | -------- |
| C1  | Règles responsive    | Quatre grilles sans `grid-cols-1` de base ; une dizaine de composants suivent la largeur de l'écran, pas la leur. | `main` en conteneur, seuils `@…` dans les pages et cartes. | S      | 1        |
| C2  | Libellés centralisés | Erreurs, recettes et courses sont dans `ui/labels/` ; titres et boutons sont encore dans les pages.               | Les y déplacer, page par page.                             | M      | 2        |
| C3  | Code non utilisé     | `hasAdaptation` et le renommage du foyer (`rename`) ne servent nulle part.                                        | Retirer le premier, brancher le second dans Foyer.         | S      | 2        |
| C4  | Erreurs invisibles   | Une erreur imprévue affiche une page de secours, mais personne n'est prévenu.                                     | Garder les dernières erreurs dans Foyer, à copier.         | S      | 3        |

## 3. Fonctionnalités

| #   | Fonctionnalité            | Besoin                                                            | Proposition                                                       | Effort | Priorité |
| --- | ------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------- | ------ | -------- |
| F1  | Invitation en attente     | Rien n'indique qu'une invitation est partie.                      | Ligne « Invitation envoyée, valable jusqu'au… », avec annulation. | S      | 2        |
| F2  | Menu de la semaine        | Choisir les repas à l'avance, puis en tirer les courses.          | Vue par jour, sur la sélection existante.                         | M      | 2        |
| F3  | Courses selon la variante | La liste suit toujours la recette d'origine.                      | Choix original ou variante ; demande des quantités structurées.   | M      | 3        |
| F4  | Photos                    | Pas de photo des plats ; Firebase Storage demande le plan payant. | À décider.                                                        | M      | 3        |
