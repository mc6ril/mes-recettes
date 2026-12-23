# Décisions

Règles validées du projet, une ligne chacune : la décision, puis pourquoi.
Reprises de « Mes finances » quand elles s'appliquent. Une décision prise en conversation va d'abord dans [decisions-a-valider.md](decisions-a-valider.md).

## Architecture

- Hexagonale, comme « Mes finances » : `ui` → `core` ← `adapters`. Le core ne connaît ni React, ni le navigateur, ni Firebase.
- Ports dans `core/<domaine>/interface.ts` ; `app/container.ts` est le seul endroit qui les associe à leurs adapters.
- Le core ne capture aucune erreur technique ; les adapters les traduisent en codes, `ui/errorMessages.ts` choisit les mots.
- Le mot affiché relève de `ui/labels/`, la règle métier du `core`. Fonctions de texte nommées d'après ce qu'elles renvoient (`…Label`), pas « mapper ».
- Tous les hooks dans `src/hooks`. `ui/pages` assemble ; les blocs reliés aux données sont des organismes.

## Données

- Un document par recette, par recette choisie, par ajout et par coche. Deux personnes ne s'écrasent pas.
- Liste de courses calculée, jamais enregistrée : changer les portions suffit à la mettre à jour.
- Une coche vaut pour la quantité affichée quand on l'a cochée. Si la quantité change, l'article se décoche : il en manque peut-être.
- Une botte, un œuf ou un sachet s'arrondit à l'unité supérieure ; le détail par recette garde la quantité exacte.
- Sel, poivre, huiles et vinaigres courants à part (« Dans le placard »), hors de l'avancement.
- Quantité d'origine d'abord, variante du foyer affichée à côté en orange, comme dans les fiches Word. Les courses suivent l'original.
- Un foyer n'est annoncé qu'une fois connu du serveur. Avant, les règles refusent l'accès à ses recettes.
- L'import ne remplace jamais une recette déjà présente : elle a pu être modifiée.

## Interface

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
- Compte GitHub `mc6ril` uniquement. Projet personnel.
- Code, commits, PR et docs en français.
- README = le projet ; le reste dans `docs/` ; règles IA dans `CLAUDE.md`.
