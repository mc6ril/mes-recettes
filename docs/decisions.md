# Décisions

Une ligne chacune : la décision, puis pourquoi.

## Architecture

- Hexagonale, comme « Mes finances » : `ui` → `core` ← `adapters`. Le core ne connaît ni React, ni le navigateur, ni Firebase.
- Ports dans `core/<domaine>/interface.ts` ; `app/container.ts` est le seul endroit qui les associe à leurs adapters.
- Le core ne capture aucune erreur technique ; les adapters les traduisent en codes, `ui/errorMessages.ts` choisit les mots.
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
- Grilles en colonnes automatiques (`grid-fill-*`, `grid-fit-*`), textes en `clamp()`, fenêtres en `<dialog>` natif.
- Animations en réponse à un geste ou à un changement, jamais en décoration ; réglage « réduire les animations » respecté.

## Sécurité

- `firestore.rules` : tout refusé sauf ce qui est permis, adresse confirmée obligatoire, règles testées sur l'émulateur.
- Invitation à usage unique, valable sept jours.
- Déconnexion : les données gardées sur l'appareil sont effacées.

## Tests

- Logique, règles Firestore et adapters testés ; pas le rendu des composants. E2E limité aux parcours critiques, sur ordinateur et téléphone.
