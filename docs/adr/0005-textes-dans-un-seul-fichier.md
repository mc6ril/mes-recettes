# 0005. Textes dans un seul fichier

Statut : Acceptée · Date : 2026-12-26

## Contexte

Des textes dispersés dans les composants se relisent mal et finissent par mélanger les tons.

## Décision

Tous les textes dans `ui/locales/fr.json`, une phrase entière par clé, lue par `t()`. Même format qu'i18next, sans la dépendance tant qu'il n'y a qu'une langue.

## Conséquences

- Les textes se relisent d'un coup, et une seconde langue reste possible sans les réécrire.
- Pas de phrase assemblée par morceaux dans le code.
