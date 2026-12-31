# 0001. Architecture hexagonale

Statut : Acceptée · Date : 2026-12-23

## Contexte

Les règles métier (courses, semaine, apports) doivent se tester sans navigateur ni base de données. Firebase et React ne doivent pas les imposer.

## Décision

`ui` et `hooks` → `core` ← `adapters`.

- `core` : les règles métier. Il ne connaît ni React, ni le navigateur, ni Firebase.
- `adapters` : Firebase, stockage, navigateur. Ils implémentent les contrats (« ports ») déclarés dans `core/domain/<sujet>/interface.ts`.
- `app/container.ts` : le seul endroit qui associe un port à son adapter.
- `hooks` : relient le core à React. `ui` : affiche.

Les adapters traduisent les erreurs techniques en codes. Le core les renvoie dans un `Result`, `ui/errorMessages.ts` choisit les mots.

## Conséquences

- Le core se teste vite, avec de faux adapters.
- Un nouvel accès extérieur demande un port, un adapter et une ligne dans le container.
