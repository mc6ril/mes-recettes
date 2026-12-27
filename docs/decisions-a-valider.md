# Décisions à valider

Décisions prises en conversation. Elles s'appliquent au chantier en cours, pas encore comme règles générales.
À relire dans une conversation dédiée : garder (passe dans [decisions.md](decisions.md)), reformuler ou jeter, puis retirer d'ici.

- Import : une recette déjà présente n'est mise à jour que sur demande (case décochée par défaut). Une sauvegarde de l'app remplace tout ; le fichier des fiches Word ne corrige que les titres, car il ignore nos notes. Nuance « L'import ne remplace jamais une recette déjà présente ».
- Connexion Google dans une instance Firebase à part, préparée seulement sans session. Sur téléphone, Firebase attend ce module avant de reconnaître une session : chaque ouverture le payait.
- On charge toutes les recettes, on n'en affiche que 24 au premier rendu ; le reste suit aussitôt. Paginer le chargement casserait recherche, filtres, courses et hors ligne.
- Installation proposée dans Foyer → Réglages, jamais par une fenêtre spontanée. Safari ne laisse pas l'app la déclencher : on y affiche la marche à suivre.
- Variante faite de vrais ingrédients du catalogue, plus de texte libre : un texte ne se calcule pas (courses, bientôt calories). Remplace « Quantité d'origine d'abord… ».
- La variante sert de référence partout : courses, mode cuisine, calories. La fiche barre l'original ; deux quantités différentes entre la fiche et les courses prêteraient à confusion.
- Anciennes variantes converties à la lecture, sans migration de la base. Ce que l'app ne comprend pas reste affiché « à préciser » et suit l'original : mieux vaut demander que deviner.
- Apports calculés, jamais enregistrés, comme les courses : corriger `core/nutrition/nutrition.json` corrige toutes les recettes. Ceux notés sur une fiche passent avant.
- Valeurs de la table Ciqual 2025 (Anses), citée dans l'app : la licence CC BY 4.0 l'exige. Chaque ingrédient garde le nom de l'aliment choisi, pour vérifier la correspondance.
- Répartition en part des calories, pas du poids : l'eau fausserait la comparaison.
- Matière grasse ou sucre sans quantité : dose supposée par portion, annoncée. L'ignorer sous-estimerait la plupart des recettes. Pas de total si plus d'un ingrédient sur quatre manque.
- Fiche : à droite du titre, seules les actions courantes. Celles qu'un clic à côté rendrait gênantes (date de cuisson, modification, suppression) sont dans « … », avec leur texte. Une icône seule garde un mot dessous sur écran tactile : pas de survol pour l'expliquer.
- Repères d'un plat, jamais de verdict « équilibré » : comparé à nos propres étiquettes, le calcul se trompe trop souvent. « Équilibre » reste notre avis.
- Seuils de l'OMS, confirmés à la source ; ceux de l'Anses n'ont pas pu l'être. Part d'un plat choisie par nous (150 g de légumes et fruits, 7 g de fibres), avec 10 % de tolérance car les quantités sont approximatives.
- Pas de repères pour un dessert, un apéro, un basique, un fromage ou un petit-déjeuner : ce n'est pas un plat. Pas de sel : rarement chiffré, le résultat tromperait.
- Graisses saturées trop hautes : on nomme les ingrédients qui pèsent le plus (trois au maximum), pour savoir quoi remplacer. Seuil gardé strict même si beaucoup de plats le dépassent : c'est ce qu'on cherche à améliorer.
- Saisie d'un ingrédient en deux champs, quantité et nom : deux colonnes se lisent d'un coup d'œil. Une ligne entière tapée ou collée se range seule, quantité devant ou derrière.
- Repères visibles pendant la modification, avec la valeur enregistrée à côté de la nouvelle : on voit si un changement rapproche du but.
- Le nom d'un ingrédient fait foi : à la lecture, une ligne rejoint l'entrée du catalogue qui porte ce nom. Affiner le catalogue (crèmes 15 % et 5 %) corrige ainsi les recettes déjà enregistrées, sans migration.
- Historique dans la recette : qui, quand, et l'écart sur les ingrédients réellement utilisés. Cinquante modifications au plus, sans les notes ni les réalisations.
- Un fichier de variantes ne s'applique qu'à une recette sans variante et inchangée depuis : vos choix passent avant ceux de Claude AI. L'original reste, barré.
- Équilibrer sans dénaturer : agir d'abord sur les quantités présentes, puis remplacer, enfin ajouter. Pas de crème allégée là où elle doit monter en chantilly.
- Aucune épice ne « brûle » assez de calories pour compter. Elle sert à garder du goût quand on retire du gras.
- Base commune de recettes, lue par tout compte à l'adresse confirmée : un nouveau foyer ne part pas de zéro. Les courses restent propres au foyer. Écarte la fermeture des inscriptions (piste D2).
- Modifier une recette de base en crée une copie pour le foyer, qui la remplace chez lui seul ; la supprimer la masque. Une correction de la base atteint ainsi tous ceux qui n'y ont pas touché.
- Notes et dates de cuisson enregistrées à part de la recette : noter une cuisson ne doit pas créer de copie. La base n'en contient aucune, ni historique.
- Une seule personne modifie la base, l'administrateur : une erreur s'y verrait chez tous.
- La base se gère sur sa propre page, jamais depuis la fiche d'une recette : la fiche montre la version du foyer, on ne savait plus laquelle on publiait ou retirait. Une version du foyer ne remplace donc plus une originale ; on corrige l'originale.
- Une recette créée ou importée est visible des foyers amis, sauf case « Garder pour mon foyer » : on devient amis pour partager, un geste par recette l'aurait fait oublier. Remplace « Nouvelle recette privée par défaut ».
- « J'aime » plus tard, un par personne : à deux ou trois foyers, un classement ne dit rien.
- À l'ouverture, on ne demande au serveur que les recettes changées depuis la dernière fois ; le reste vient de l'appareil. Après une demi-heure d'absence, Firebase refacture sinon toute la liste. Une suppression laisse donc une marque, pour que les autres appareils la voient.
- Foyers amis par lien, à la place d'un partage public : on sait qui lit nos recettes, et rien n'est à modérer.
- Un document par ami, déposé chez le lecteur, avec toutes ses recettes : une lecture par ami à l'ouverture, au lieu d'une par recette. L'existence du document fait l'amitié ; aucune liste à tenir ailleurs.
- Le document d'un ami s'arrête à 900 Ko, environ 230 recettes : Firestore refuse au-delà de 1 Mio. La suivante reste chez nous et l'app le dit.
- Les recettes d'amis ne retardent jamais les nôtres, et leur échec ne bloque rien.
- Un lien d'ami ne nomme personne, ni celui qui invite ni celui qui accepte : seuls les foyers se connaissent.
- La copie d'une recette d'ami ne va ni aux autres amis ni dans la base commune : elle ne nous a été montrée qu'à nous.
- Tous les textes de l'app dans `ui/locales/fr.json`, une phrase entière par clé, lue par `t()`. Une autre langue sera un autre fichier. Même format qu'i18next (`{{valeur}}`, `_one`/`_other`), pour pouvoir y passer sans réécrire les textes ; pas de dépendance tant qu'il n'y a qu'une langue. Remplace « Le mot affiché relève de `ui/labels/` », qui ne garde que le choix de la phrase et la mise en forme.
- Un texte dit ce que la personne peut faire ou ce qui va changer pour elle, jamais comment l'app fonctionne. Ni terme technique, ni nom de service, ni justification d'un choix.
- « Tu » partout ; « vous » seulement pour plusieurs personnes à la fois. Le mélange obligeait à deviner à qui l'app parlait.
- « Base commune » s'affiche « Carnet commun » : le mot « base » vient du code.
- `hooks`, `pages`, `atoms`, `molecules` et `tests/core` rangés en sous-dossiers par fonctionnalité, ou par rôle pour les composants génériques. À plat, on ne retrouvait plus rien.
- Foyer en quatre rubriques, chacune avec son adresse : Membres, Amis, Carnet, Réglages. Neuf blocs sans rapport s'empilaient sur une page.
- Sauvegarde gardée malgré Firestore : le plan gratuit ne sauvegarde rien, et une suppression vaut pour tout le foyer. Un fichier est le seul retour en arrière.
