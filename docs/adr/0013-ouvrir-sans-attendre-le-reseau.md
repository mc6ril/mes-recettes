# 0013. Ouvrir l'app sans attendre le réseau

Statut : Proposée · Date : 2027-01-01

## Contexte

À l'ouverture, Firebase revérifie la session en ligne avant de l'annoncer, et Firestore attend cette annonce pour lire son cache. Sur un réseau lent, l'app reste plusieurs secondes sur l'écran de démarrage alors que tout est sur l'appareil. Hors ligne, elle s'ouvre aussitôt.

Firebase n'offre aucun réglage : demande ouverte depuis 2020 ([#4133](https://github.com/firebase/firebase-js-sdk/issues/4133)), proposition non fusionnée ([#10751](https://github.com/firebase/firebase-js-sdk/pull/10751)).

## Décision

- Pendant l'ouverture seulement, `sessionRequests.ts` refuse les appels de session de Firebase. Il se comporte alors comme hors ligne : il rouvre la session gardée sur l'appareil. La session est vérifiée 5 s plus tard : plus tôt, la vérification ferait rouvrir à Firestore ses connexions et retarderait les nouveautés.
- Seule une adresse déjà confirmée dans le jeton gardé s'ouvre ainsi. Sinon on attend : les règles Firestore refuseraient l'accès.
- Une copie des recettes à part a été écartée : données en double, à effacer à la déconnexion, pour un gain faible une fois l'attente du réseau supprimée.

## Conséquences

- L'ouverture ne dépend plus du réseau.
- Une session fermée à distance montre les données de l'appareil le temps de la vérification, comme hors ligne, puis déconnecte.
- On s'appuie sur un comportement interne de Firebase. Un parcours e2e le surveille à chaque mise à jour.
- À retirer dès que Firebase propose ce réglage.
