# 0012. Un dossier du core par sujet, sans boucle

Statut : Acceptée · Date : 2026-12-31

## Contexte

Les dossiers du core mélangeaient français et anglais. `recettes/` réunissait le modèle, le formulaire, les filtres, l'import et la lecture d'un ingrédient. Les dossiers dépendaient les uns des autres en boucle : on ne pouvait pas en comprendre ni en changer un seul.

## Décision

- Quatre étages. Chacun n'importe que lui-même et ceux du dessous :
  - `shared` : briques sans métier ;
  - `domain` : règles, types et contrats, un dossier par sujet ;
  - `store` : état courant de l'app ;
  - `use-cases` : actions de l'utilisateur, un dossier par sujet, sous le même nom que dans `domain`.
- Dossiers en anglais, comme le reste du code. Commentaires et tests restent en français.
- Un sujet par dossier. Celui des recettes est découpé :
  - `recipe` : la recette elle-même ;
  - `recipe-search` : filtres et tris ;
  - `recipe-storage` : ce qui s'enregistre à part et ce qui se partage ;
  - `recipe-transfer` : ce qu'un import ajoute, met à jour ou laisse ;
  - `recipe-book` : réunion de la base commune, des recettes du foyer et de celles des amis.
- La saisie d'une recette est une action : `use-cases/recipe/form`.
- Les formats (forme enregistrée, anciennes versions, fichiers) sont dans les adapters : le core ne connaît que la recette à jour.
- Une action touche souvent plusieurs sujets : rangées dans `domain`, elles créaient la moitié des boucles.
- Aucune boucle entre dossiers. Un type va chez celui qui le définit, pas chez celui qui s'en sert. `coreContract.test.ts` vérifie les étages, les noms et les boucles.
- Tout contrat du core et des adapters est tenu par une classe.
- Imports `@/…` dès qu'on sort du dossier : le chemin dit l'étage et le sujet.

## Conséquences

- Un sujet se lit et se teste sans les autres.
- Créer un dossier du core demande de l'ajouter à la liste du test : c'est voulu, pour éviter un nouveau fourre-tout.
- Les branches ouvertes avant ce changement auront des conflits.
