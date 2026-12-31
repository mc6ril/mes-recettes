---
paths:
  - "src/**/*.{ts,tsx}"
  - "tests/**/*.ts"
---

# Code

## Où ranger

- Le core a quatre étages. Chacun n'importe que lui-même et ceux du dessous, sans boucle entre dossiers :
  1. `src/core/shared/` : briques sans métier (erreurs, texte, dates) ;
  2. `src/core/domain/<sujet>/` : règles, types et contrats d'un sujet ;
  3. `src/core/store/` : état courant de l'app ;
  4. `src/core/use-cases/<sujet>/` : actions de l'utilisateur, sous le même nom que leur sujet dans `domain`. Son `interface.ts` contient ce que les autres actions appellent.
- Accès extérieur (Firebase, navigateur, stockage) : `src/adapters/`. Lien avec React : `src/hooks/<fonctionnalité>/`. Affichage : `src/ui/`.
- `core` n'importe ni `adapters`, ni `hooks`, ni `ui`, ni React, ni Firebase. `adapters` n'importe du `core` que ses contrats, ses types et `shared/errors` : une règle métier dont ils ont besoin leur est fournie par le container, derrière un contrat (`StorageRulesInterface`). `adapterContract.test.ts` le vérifie.
- Forme enregistrée, ancien format, fichier importé ou exporté : dans `adapters` (`recipes/`, `files/`). Le core ne reçoit que des recettes à jour.
- `core` ne contient aucun texte à afficher : ni phrase, ni libellé, ni mot par défaut, ni mise en forme, ni ordre alphabétique d'une langue. Il renvoie des codes, des identifiants et des nombres ; `ui/labels/` écrit les mots, `ui/locales/` les contient. Ce qui dépend de la langue lui est fourni par `KitchenLanguage` (`core/domain/language/interface.ts`). `tests/architecture/coreContract.test.ts` le vérifie : ne pas y ajouter d'exception pour faire passer un texte.
- Seul `src/app/container.ts` importe des adapters. Un hook les atteint par `useContainer()`.
- Contrats et types : `core/domain/<sujet>/interface.ts` ou `model.ts`, chez le sujet qui les définit, pas chez celui qui s'en sert.

## Écrire

- Chercher l'existant (`git grep`) avant d'écrire une fonction, un type ou un composant.
- Noms en anglais, dossiers compris ; commentaires et tests en français.
- Fonctions fléchées partout, jamais `function`.
- Dans le core et les adapters, un contrat est toujours tenu par une classe `X implements XInterface`, dans `X.ts`, jamais par un objet ou une fonction qui en fabrique un : champs `readonly #privés`, dépendances au constructeur. Calcul sans état : une fonction fléchée exportée.
- `interface` pour le contrat d'une classe ou d'un port, suffixe `Interface`. `type` pour tout le reste, props comprises.
- Une méthode se transmet avec son objet : `run(() => auth.signOut())`, pas `run(auth.signOut)`.
- Export nommé, sauf un composant : `export default`.
- Imports : `./` dans le même dossier, `@/…` partout ailleurs (`@tests/…` pour les tests). Jamais `../`, un test le vérifie.
- Ni `!`, ni `any`. `as` seulement là où une donnée extérieure entre dans l'app ; vérifier la valeur est préférable.
- Une donnée enregistrée ou comparée est un code (`2 cs`), jamais le texte affiché (« 2 c. à s. ») : il change avec la langue.
- Constante nommée pour un seuil métier.
- Commentaire `/** … */` court, seulement pour ce que le nom ne dit pas : une unité, une règle, un pourquoi.

## Erreurs

- Un échec attendu se renvoie : `Result<T>`, avec `ok()` et `fail(code)` de `core/shared/errors.ts`. Il ne se lance pas.
- L'adapter traduit l'erreur technique en code. Le core la fait remonter telle quelle : ni `try`, ni `catch`, ni `JSON.parse`. `ui/errorMessages.ts` choisit les mots : un nouveau code y a son message.
- L'heure, les identifiants et l'utilisateur sont reçus en paramètre (`now`, `newId`), jamais lus dans le core.

## Données

- Changer la forme d'une recette : les recettes déjà enregistrées doivent toujours s'ouvrir. Conversion à la lecture, pas de migration.
- Nouvelle collection : la couvrir dans `firestore.rules` avec ses tests, et dans l'effacement de `FirestoreHouseholds` si elle est sous `households/{id}`.
