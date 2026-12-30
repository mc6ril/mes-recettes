# 0012. Un dossier du core par sujet, sans boucle

Statut : Proposée · Date : 2026-12-31

## Contexte

Les dossiers du core mélangeaient français et anglais. `recettes/` réunissait le modèle, le formulaire, les filtres, l'import et la lecture d'un ingrédient. Les dossiers dépendaient les uns des autres en boucle : on ne pouvait pas en comprendre ni en changer un seul.

## Décision

- Dossiers en anglais, comme le reste du code. Commentaires et tests restent en français.
- Un sujet par dossier. Celui des recettes est découpé :
  - `recipe` : la recette elle-même ;
  - `recipe-form` : sa saisie ;
  - `recipe-search` : filtres et tris ;
  - `recipe-storage` : lecture d'une recette enregistrée, même ancienne ;
  - `recipe-transfer` : import et export de fichiers ;
  - `recipe-book` : réunion de la base commune, des recettes du foyer et de celles des amis.
- Tous les cas d'usage dans `use-cases`, au-dessus du `store` et des sujets. Rangés dans les sujets, ils créaient la moitié des boucles.
- Aucune boucle entre dossiers. Un type va chez celui qui le définit, pas chez celui qui s'en sert. `coreContract.test.ts` vérifie les noms et les boucles.

## Conséquences

- Un sujet se lit et se teste sans les autres.
- Créer un dossier du core demande de l'ajouter à la liste du test : c'est voulu, pour éviter un nouveau fourre-tout.
- Les branches ouvertes avant ce changement auront des conflits.
