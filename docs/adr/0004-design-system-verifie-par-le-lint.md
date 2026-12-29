# 0004. Design system vérifié par le lint

Statut : Acceptée · Date : 2026-12-23

## Contexte

Tailles et couleurs de texte choisies au cas par cas : un changement d'allure obligeait à corriger trente fichiers.

## Décision

- Couleurs et tailles dans `design-system/tokens.css`, rôles de texte dans `typography.ts`, fonds dans `surfaces.ts`.
- Un composant choisit un rôle (`Text`, `Title`), jamais une taille ou une couleur.
- Composants rangés en `atoms`, `molecules` et `organisms`.
- Biome refuse les balises de texte brutes et les classes typographiques hors de `atoms/`.

## Conséquences

- L'allure se change à un seul endroit.
- Un besoin nouveau passe d'abord par le design system.
