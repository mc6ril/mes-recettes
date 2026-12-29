# Contribuer

Aucun accès particulier n'est nécessaire : on travaille sur sa propre copie, Cyril relit et fusionne.

## Une seule fois

1. Sur GitHub, créer un fork (sa copie du dépôt) de `mc6ril/mes-recettes`, avec son compte personnel.
2. Installer [Node](https://nodejs.org) (version dans `.nvmrc`), Java 25 et [Claude Code](https://claude.com/claude-code).
3. Récupérer le projet :

```bash
git clone https://github.com/TON-COMPTE/mes-recettes.git
cd mes-recettes
git remote add upstream https://github.com/mc6ril/mes-recettes.git
npm install
npx playwright install chromium
```

Les règles d'IA du projet arrivent avec : ouvrir Claude Code dans ce dossier suffit.

## À chaque ajout

1. Repartir de la dernière version :

```bash
git fetch upstream
git switch -c feat/nom-court --no-track upstream/main-dev
```

2. Lancer l'app avec `npm run dev:emulator` : une base locale et vide, sans risque pour les vraies recettes.
3. Décrire le besoin à Claude avec `/nouvel-ajout`. Lui demander d'expliquer ce qui n'est pas clair.
4. Relire et essayer le résultat, puis `/preparer-pr`.
5. Ouvrir la PR vers `main-dev` de `mc6ril/mes-recettes`. Cyril commente ; chaque correction est un nouveau commit.

Le ticket se suit dans le Kanban : le passer dans « In progress » en commençant. La suite est automatique si la PR contient `Closes #` et son numéro ([détail](docs/adr/0010-suivi-des-tickets.md)).

Pour choisir un sujet : la colonne « Ready » du Kanban, ou une idée des [pistes d'amélioration](docs/pistes-amelioration.md). Pour comprendre les choix : [décisions](docs/decisions.md) et [ADR](docs/adr/README.md).

Le dépôt est public : jamais de vraie recette personnelle, d'adresse, de mot de passe ou de clé.
