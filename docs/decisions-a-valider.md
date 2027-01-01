# Décisions à valider

Décisions prises en conversation. Elles s'appliquent au chantier en cours, pas encore comme règles générales.
À relire dans une conversation dédiée : garder (passe dans [decisions.md](decisions.md)), reformuler ou jeter, puis retirer d'ici.

Dernière relecture le 27/12/2026, version 0.14.0.

- Conventions de code et règles d'IA versionnées dans `.claude/`, contributions par fork : ADR [0008](adr/0008-conventions-de-code.md) et [0009](adr/0009-regles-ia-dans-le-depot.md). Sans elles, chaque IA suivait les réglages de son propriétaire.
- Un ajout = un ticket = une PR, et le ticket suit son état dans le Kanban : ADR [0010](adr/0010-suivi-des-tickets.md). À plusieurs, on doit voir ce qui est pris.
- Farine absente de Ciqual : le grain entier cru de Ciqual s'il existe, sinon la table américaine USDA, affichée « Valeurs estimées ». Moudre ne change pas les apports.
- Goûter toujours affiché entre midi et soir, sauf les jours passés : caché tant qu'il était vide, personne ne savait qu'il existait.
- Retirer une recette de la semaine la retire aussi des courses : on ne compte plus la cuisiner. La noter comme faite ne touche pas aux courses.
- « Riche en protéines » se calcule : 25 g et 25 % des calories par portion. Rien à cocher, et corriger les apports corrige le filtre.
- Batch cooking est une case, pas une catégorie : un chili reste dans « Viande ». Le filtre n'apparaît que si une recette est cochée.
- « Tous mes amis » n'apparaît qu'à partir de deux foyers amis : avec un seul, « Chez… » suffit.
- Tri des recettes : la liste choisit le critère, le bouton choisit le sens et l'affiche. Les deux sens étaient aussi dans la liste, le bouton faisait doublon.
- Partage public par lien, recette par recette : c'est ainsi que l'app se fait connaître. Remplace « à la place d'un partage public » dans Foyers amis ; rien n'est listé, et un signalement suffit comme modération.
- Le lien montre une copie, mise à jour quand on le renvoie : une modification en cours ne part pas sans qu'on l'ait voulu.
- Seules les recettes créées ou importées par le foyer se partagent par lien, jamais une copie : elle ne nous appartient pas.
- Garder une recette pour son foyer, la supprimer ou supprimer le compte coupe son lien.
- Aucun outil payant tant que l'app n'a pas d'utilisateurs prêts à payer.
- Connexion Google par le domaine de l'app, et par redirection dans le même onglet sur téléphone : recommandation de Firebase. La fenêtre y perdait parfois l'état de la connexion. Pas de parcours maison ni de contournement : on suit ceux de Google et de Firebase.
- Dans le navigateur intégré d'une app (Messenger, Instagram…), pas de bouton Google, mais une invitation à ouvrir Safari ou Chrome : Google y refuse la connexion.
- Une coche enregistre la quantité en codes (« 2 cs »), pas la phrase affichée : elle doit valoir dans toutes les langues. Une partie des coches en cours saute une fois à la mise à jour ; garder l'ancien format aurait laissé du français dans le core.
- Identifiants de rayons en anglais, ceux des ingrédients inchangés : les seconds sont enregistrés dans les recettes.
- Mêmes clés dans tous les fichiers de langue, vérifié avant chaque commit et en CI : un texte oublié se voit tout de suite, pas chez la personne qui lit l'app. Les synonymes d'un ingrédient restent libres.
- Langues, lint, types, tests et build avant chaque commit (Husky) : quelques secondes, et une erreur se voit avant la CI. Les tests sur émulateur et les parcours restent en CI, trop longs et liés à Java.
- Saisie d'un ingrédient en trois champs, quantité, unité et nom : l'unité se choisit dans une liste et s'enregistre en code, pour valoir dans toutes les langues. Remplace « en deux champs » ; une ligne entière tapée ou collée se range toujours seule.
- Une unité importée hors de la liste reste proposée sur sa ligne : ouvrir ou modifier une recette ne doit rien perdre.
- Quantité illisible (« un peu ») : elle rejoint le nom au lieu d'être refusée ou transformée en nombre.
- « Fromage frais » a sa propre fiche, il n'est plus un autre nom du fromage à la crème. Les marques courantes (Saint Môret, Philadelphia, Boursin…) aussi : c'est le nom qu'on tape et qu'on cherche en rayon.
- L'app s'ouvre avec la session et les données de l'appareil, et vérifie derrière : ADR [0013](adr/0013-ouvrir-sans-attendre-le-reseau.md). Sur un réseau lent, chaque ouverture attendait plusieurs secondes pour rien.
- Une collection déjà lue s'affiche même si son repère a plus d'un mois, puis se relit : un carnet vide bloquait sinon l'ouverture.
- Une attente se demande par `useLoading(état)` et s'affiche après 300 ms : un fouet au centre pour une page, une barre en haut pour une action. Elle se voit partout pareil, une attente brève ne clignote pas. Le bouton garde le sien : dans une fenêtre ouverte, la barre passe dessous.
- Un article ajouté à la main rejoint la ligne de la recette qui le demande : deux lignes le faisaient acheter en double. La ligne se décoche alors, il en manque peut-être ; un basique demandé à la main quitte le placard.
- Terminer les courses propose de garder les articles manquants, avec leur quantité : on les achète souvent ailleurs. Ils deviennent des ajouts à la main, sans lien avec les recettes : celles-ci ne sont plus à acheter en entier. Le placard n'est pas gardé, il n'était qu'à vérifier.
- Thème choisi posé en `data-theme` sur la page, `color-scheme` fixé dans le CSS : posé en JavaScript, il restait sans effet une fois l'app compilée. Un parcours le vérifie sur la version compilée, le mode développement ne montrait pas l'erreur.
- « Supprimer » réservé aux recettes du foyer. Celle du carnet commun ou d'un ami se masque ; modifiée, elle propose seulement de revenir à l'originale. Le même mot pour tout laissait croire qu'on supprimait la recette des autres.
- Filtre « Mes recettes » : celles créées, importées ou modifiées par le foyer, même sans ami. Pas « Mon carnet » : le carnet contient aussi le carnet commun, le même mot aurait deux sens.
