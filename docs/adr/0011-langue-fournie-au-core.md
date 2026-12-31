# 0011. Langue fournie au core

Statut : Proposée · Date : 2026-12-30

## Contexte

Le core écrivait les quantités, nommait les rayons et contenait le catalogue en français. Une coche de courses enregistrait même la phrase affichée : dans une autre langue, l'article se serait décoché. Les règles interdisaient au core d'importer l'interface, pas de contenir ses textes.

## Décision

Le core ne contient aucun texte à afficher.

- Il renvoie des codes, des identifiants et des nombres. `ui/labels/` les écrit.
- Ce dont il a besoin d'une langue (noms d'ingrédients, lecture d'une ligne, ordre alphabétique, mots par défaut) est décrit dans `core/domain/language/interface.ts`, fourni par `ui/locales/` et associé dans `app/container.ts`.
- Le catalogue garde l'identifiant et le rayon ; les noms sont dans un fichier par langue.
- Tous les fichiers de langue ont les mêmes clés. Avant chaque commit et en CI, un contrôle nomme celles qui manquent.
- Un test lit les fichiers du core et refuse un texte, une librairie ou le navigateur.

Restent en français dans le core, car ils ne s'affichent pas : les identifiants d'ingrédients et les codes d'unités, enregistrés dans les recettes. Le nom de l'aliment dans la table des apports y reste aussi : il cite la source.

## Conséquences

- Ajouter une langue ne touche pas aux règles métier.
- Une fonction du core qui lit ou trie des noms reçoit la langue en paramètre.
