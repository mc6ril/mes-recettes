# Décisions

Règles validées du projet, une ligne chacune : la décision, puis pourquoi.
Les choix structurants, avec leur contexte, sont dans les [ADR](adr/README.md).
Une décision prise en conversation va d'abord dans [decisions-a-valider.md](decisions-a-valider.md).

## Architecture

- Hexagonale, comme « Mes finances » : `ui` → `core` ← `adapters`. Le core ne connaît ni React, ni le navigateur, ni Firebase.
- Core en quatre étages, chacun n'important que lui-même et ceux du dessous : `shared` (briques sans métier), `domain` (règles, types et contrats), `store` (état courant de l'app), `use-cases` (actions de l'utilisateur). On sait où ranger, et jusqu'où porte un changement. ADR [0012](adr/0012-un-dossier-du-core-par-sujet.md).
- Un dossier par sujet, en anglais, sans boucle entre dossiers. Une action porte le nom de son sujet : `domain/week` → `use-cases/week`. Un fourre-tout ne se comprend ni ne se teste par morceaux.
- Contrat = `interface` suffixée `Interface`, dans le `interface.ts` de son sujet ; dans le core et les adapters, il est toujours tenu par une classe, jamais par un objet ou une fonction qui en fabrique un. Une seule forme à reconnaître. Un calcul sans état reste une fonction.
- Seul `app/container.ts` crée et relie les objets : changer d'adapter ne touche qu'un fichier.
- Les adapters ne prennent au core que ses contrats, ses types et ses erreurs. Eux seuls connaissent les formats : forme enregistrée, anciennes versions, fichiers.
- L'adapter attrape l'erreur technique et la traduit en code, le core la fait remonter telle quelle, `ui/errorMessages.ts` choisit les mots. Le core renvoie aussi ses propres refus (« titre vide »), sans rien attraper.
- Imports : `./` dans le même dossier, `@/…` ailleurs, jamais `../`. Le chemin dit l'étage et le sujet.
- Le core ne contient aucun texte à afficher ; ce qui dépend de la langue lui est fourni. ADR [0011](adr/0011-langue-fournie-au-core.md).
- Ces règles sont vérifiées par `tests/architecture/`. On corrige le code, on n'ajoute pas d'exception au test.
- La règle métier relève du `core`, le choix de la phrase et sa mise en forme de `ui/labels/`. Fonctions de texte nommées d'après ce qu'elles renvoient (`…Label`), pas « mapper ».
- Tous les hooks dans `src/hooks`. `ui/pages` assemble ; les blocs reliés aux données sont des organismes.
- `hooks`, `pages`, `atoms` et `molecules` rangés en sous-dossiers par fonctionnalité, ou par rôle pour les composants génériques ; `tests/core` reprend les dossiers du core. À plat, on ne retrouvait plus rien.

## Données et synchronisation

- Un document par recette, par recette choisie, par ajout et par coche. Deux personnes ne s'écrasent pas.
- À l'ouverture, on ne demande au serveur que les recettes changées depuis la dernière fois ; le reste vient de l'appareil. Après une demi-heure d'absence, Firebase refacture sinon toute la liste. Une suppression laisse donc une marque, pour que les autres appareils la voient.
- On charge toutes les recettes, on n'en affiche que 24 au premier rendu ; le reste suit aussitôt. Paginer le chargement casserait recherche, filtres, courses et hors ligne.
- Un ancien format est converti à la lecture, sans migration de la base. Ce que l'app ne comprend pas reste affiché « à préciser » : mieux vaut demander que deviner.
- Notes et dates de cuisson enregistrées à part de la recette : noter une cuisson ne doit pas créer de copie.
- Un foyer n'est annoncé qu'une fois connu du serveur. Avant, les règles refusent l'accès à ses recettes.
- Une nouvelle collection sous `households/{id}` s'ajoute à la liste effacée par `FirestoreHouseholds` : Firestore n'efface pas le contenu d'un document avec lui.
- Import : une recette déjà présente n'est mise à jour que sur demande (case décochée par défaut), elle a pu être modifiée. Une sauvegarde de l'app remplace tout ; le fichier des fiches Word ne corrige que les titres, car il ignore nos notes.
- Sauvegarde gardée malgré Firestore : le plan gratuit ne sauvegarde rien, et une suppression vaut pour tout le foyer. Un fichier est le seul retour en arrière.

## Recettes et variantes

- Variante faite de vrais ingrédients du catalogue, pas de texte libre : un texte ne se calcule pas.
- La variante sert de référence partout : courses, mode cuisine, calories. La fiche barre l'original ; deux quantités différentes entre la fiche et les courses prêteraient à confusion.
- Le nom d'un ingrédient fait foi : à la lecture, une ligne rejoint l'entrée du catalogue qui porte ce nom. Affiner le catalogue corrige ainsi les recettes déjà enregistrées.
- Saisie d'un ingrédient en deux champs, quantité et nom : deux colonnes se lisent d'un coup d'œil. Une ligne entière tapée ou collée se range seule.
- Historique dans la recette : qui, quand, et l'écart sur les ingrédients réellement utilisés. Cinquante modifications au plus, sans les notes ni les réalisations.
- Un fichier de variantes ne s'applique qu'à une recette sans variante et inchangée depuis : nos choix passent avant ceux de l'IA.
- Équilibrer sans dénaturer : agir d'abord sur les quantités présentes, puis remplacer, enfin ajouter. Pas de crème allégée là où elle doit monter en chantilly.
- Aucune épice ne « brûle » assez de calories pour compter. Elle sert à garder du goût quand on retire du gras.

## Apports et repères

- Apports calculés, jamais enregistrés : corriger `core/domain/nutrition/nutrition.json` corrige toutes les recettes. Ceux notés sur une fiche passent avant.
- Valeurs de la table Ciqual 2025 (Anses), citée dans l'app : la licence CC BY 4.0 l'exige. Chaque ingrédient garde le nom de l'aliment choisi, pour vérifier la correspondance.
- Répartition en part des calories, pas du poids : l'eau fausserait la comparaison.
- Matière grasse ou sucre sans quantité : dose supposée par portion, annoncée. L'ignorer sous-estimerait la plupart des recettes. Pas de total si plus d'un ingrédient sur quatre manque.
- Repères d'un plat, jamais de verdict « équilibré » : comparé à nos propres étiquettes, le calcul se trompe trop souvent. « Équilibre » reste notre avis.
- Seuils de l'OMS, confirmés à la source ; ceux de l'Anses n'ont pas pu l'être. Part d'un plat choisie par nous (150 g de légumes et fruits, 7 g de fibres), avec 10 % de tolérance car les quantités sont approximatives.
- Pas de repères pour un dessert, un apéro, un basique, un fromage ou un petit-déjeuner : ce n'est pas un plat. Pas de sel : rarement chiffré, le résultat tromperait.
- Graisses saturées trop hautes : on nomme les ingrédients qui pèsent le plus (trois au maximum), pour savoir quoi remplacer. Seuil gardé strict même si beaucoup de plats le dépassent : c'est ce qu'on cherche à améliorer.
- Repères visibles pendant la modification, avec la valeur enregistrée à côté de la nouvelle : on voit si un changement rapproche du but.

## Courses

- Liste de courses calculée, jamais enregistrée : changer les portions suffit à la mettre à jour.
- Une coche vaut pour la quantité affichée quand on l'a cochée. Si la quantité change, l'article se décoche : il en manque peut-être.
- Une botte, un œuf ou un sachet s'arrondit à l'unité supérieure ; le détail par recette garde la quantité exacte.
- Sel, poivre, huiles et vinaigres courants à part (« Dans le placard »), hors de l'avancement.

## Semaine

- Une recette ajoutée aux courses entre dans la semaine et y reste une fois les courses terminées : c'est là qu'on en a besoin pour cuisiner. Retirée des courses, elle ne quitte la semaine que si elle n'a pas encore de jour : c'était sans doute une erreur.
- Semaine figée du lundi au dimanche, et la suivante d'un geste : une semaine qui glissait chaque jour faisait perdre le fil. Une recette non faite garde son jour jusqu'au dimanche, puis revient dans « À placer ».
- Une recette n'est prévue qu'une seule fois, toutes semaines confondues : un document par recette, comme les courses.
- Noter une recette comme faite la sort de la semaine, d'où qu'on le fasse.
- La semaine ne retarde pas l'ouverture, et son échec ne bloque pas les recettes.
- Glisser-déposer par une poignée, sans dépendance. La toucher ou la valider au clavier ouvre le choix du jour : glisser ne doit jamais être le seul moyen.

## Carnet commun

- Base commune de recettes, lue par tout compte à l'adresse confirmée : un nouveau foyer ne part pas de zéro. Les inscriptions restent donc ouvertes.
- « Base commune » s'affiche « Carnet commun » : le mot « base » vient du code.
- Modifier une recette de base en crée une copie pour le foyer, qui la remplace chez lui seul ; la supprimer la masque. Une correction de la base atteint ainsi tous ceux qui n'y ont pas touché.
- La base ne contient ni notes, ni dates de cuisson, ni historique : ils appartiennent à chaque foyer.
- Une seule personne modifie la base, l'administrateur : une erreur s'y verrait chez tous.
- La base se gère sur sa propre page, jamais depuis la fiche d'une recette : la fiche montre la version du foyer, on ne savait plus laquelle on publiait ou retirait.

## Foyers amis

- Foyers amis sur invitation, à la place d'un partage public : on sait qui lit nos recettes, et rien n'est à modérer.
- Invitation par l'adresse exacte d'une personne, pas de recherche par nom : un annuaire exposerait tous les foyers à des inconnus, et deux noms peuvent être identiques. Le lien reste pour qui n'a pas de compte ; il ne nomme personne.
- L'app répond « Demande envoyée » sans dire si un compte existe : sinon, n'importe qui pourrait tester des adresses. Aucun e-mail ne part, il faudrait un serveur.
- Seuls le foyer qui invite et la personne invitée voient l'adresse, effacée dès que la demande est acceptée, refusée ou annulée.
- Une recette créée ou importée est visible des foyers amis, sauf case « Garder pour mon foyer » : on devient amis pour partager, un geste par recette l'aurait fait oublier.
- La copie d'une recette d'ami ne va ni aux autres amis ni dans la base commune : elle ne nous a été montrée qu'à nous.
- Un document par ami, déposé chez le lecteur, avec toutes ses recettes : une lecture par ami à l'ouverture, au lieu d'une par recette. L'existence du document fait l'amitié ; aucune liste à tenir ailleurs.
- Le document d'un ami s'arrête à 900 Ko, environ 230 recettes : Firestore refuse au-delà de 1 Mio. La suivante reste chez nous et l'app le dit.
- Les recettes d'amis ne retardent jamais les nôtres, et leur échec ne bloque rien.

## Compte

- Supprimer son compte efface aussi le foyer si on y est seul ; sinon les recettes restent aux autres membres, et un propriétaire qui part confie le foyer au membre suivant. Un foyer sans propriétaire serait bloqué.
- Foyer effacé : les recettes le sont vraiment, sans marque. Il n'y a plus d'autre appareil à prévenir.
- Identité redemandée juste avant de changer le mot de passe ou de supprimer le compte : un téléphone laissé ouvert ne doit pas suffire.
- Connexion Google dans une instance Firebase à part, préparée seulement sans session. Sur téléphone, Firebase attend ce module avant de reconnaître une session : chaque ouverture le payait.

## Navigation et écrans

- Quatre onglets : Recettes, Semaine, Courses, Foyer. Ingrédients est dans Recettes : on le consulte en pensant à une recette.
- Foyer en quatre rubriques, chacune avec son adresse : Membres, Amis, Carnet, Réglages. Neuf blocs sans rapport s'empilaient sur une page.
- Fiche : à droite du titre, seules les actions courantes. Celles qu'un clic à côté rendrait gênantes (date de cuisson, modification, suppression) sont dans « … », avec leur texte. Une icône seule garde un mot dessous sur écran tactile : pas de survol pour l'expliquer.
- Sur téléphone, catégories et foyers amis en listes déroulantes, pas en pastilles à faire défiler : une bande qui sort de l'écran cache une partie des choix.
- Installation proposée dans Foyer → Réglages, jamais par une fenêtre spontanée. Safari ne laisse pas l'app la déclencher : on y affiche la marche à suivre.

## Textes

- Tous les textes dans `ui/locales/fr.json`, une phrase entière par clé, lue par `t()`. Même format qu'i18next (`{{valeur}}`, `_one`/`_other`), pour pouvoir y passer sans les réécrire ; pas de dépendance tant qu'il n'y a qu'une langue.
- Un texte dit ce que la personne peut faire ou ce qui va changer pour elle, jamais comment l'app fonctionne. Ni terme technique, ni nom de service, ni justification d'un choix.
- « Tu » partout ; « vous » seulement pour plusieurs personnes à la fois. Le mélange obligeait à deviner à qui l'app parlait.

## Design system

- Pas de photo : chaque recette a son torchon, couleurs de la catégorie et tissage tiré de son identifiant. Firebase Storage demande le plan payant.
- Allure des textes décidée dans `design-system/typography.ts` seulement : un composant choisit un rôle (`Text`, `Title`), jamais une taille ou une couleur. Le lint refuse les balises de texte brutes et les classes typographiques hors de `atoms/`. Le cas par cas obligeait à corriger trente fichiers.
- Fonds colorés dans `design-system/surfaces.ts`, avec la couleur de texte lisible dessus.
- Couleurs et tailles viennent de `design-system/tokens.css` ; `light-dark()` donne les deux thèmes.
- Unités en rem ; px seulement pour bordures, ombres et motifs. Le rem suit la police choisie dans le navigateur.
- Toute grille déclare ses colonnes dès la plus petite taille (`grid-cols-1`). Une colonne implicite s'élargit au texte et déborde de l'écran.
- Seuils d'écran (`sm:`, `md:`, `lg:`) réservés au cadre (navigation, en-tête, fenêtres) ; une page ou une carte suit sa place par container queries.
- Pas de coupure silencieuse du débordement : elle masque les bugs.
- Design system d'abord : un motif répété trois fois entre dans `atoms/` ou `molecules/`.
- Grilles en colonnes automatiques (`grid-fill-*`, `grid-fit-*`), textes en `clamp()`, fenêtres en `<dialog>` natif.
- Animations en réponse à un geste ou à un changement, jamais en décoration ; réglage « réduire les animations » respecté.

## Sécurité

- `firestore.rules` : tout refusé sauf ce qui est permis, adresse confirmée obligatoire, règles testées sur l'émulateur.
- CSP limitée au site et aux seuls domaines Google nécessaires.
- Aucune donnée personnelle réelle dans le dépôt, les tests ou les captures.
- Invitation à usage unique, valable sept jours.
- Déconnexion : les données gardées sur l'appareil sont effacées.

## Tests

- TDD : test rouge, code, test vert.
- On teste la logique (core, libellés), les règles Firestore et les adapters ; pas le rendu des composants. Le rendu change souvent, la logique porte les bugs coûteux.
- E2E limité aux parcours critiques, sur ordinateur et téléphone, obligatoire en CI. Il a trouvé trois bugs que les autres tests ne voyaient pas.

## Outillage

- Dépendances à version exacte. Builds reproductibles ; Dependabot propose les mises à jour.
- Biome pour le formatage, l'ordre des imports et le lint, vérifié en CI. Un seul outil, rapide.

## Process

- Une branche par ajout, partie de `main-dev`, PR vers `main-dev`. Une PR se relit et s'annule seule.
- `main` n'avance que par le workflow Release, qui déploie. Ce qui est sur `main` est en ligne.
- Règles de branches versionnées dans `.github/rulesets/`. On peut les relire et les remettre.
- Chacun contribue depuis son compte GitHub personnel ; pour Cyril, `mc6ril` uniquement. Projet personnel.
- Code, commits, PR et docs en français.
- README = le projet ; le reste dans `docs/` ; règles IA dans `CLAUDE.md`.
