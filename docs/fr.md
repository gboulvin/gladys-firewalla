# Firewalla

Pare-feu Firewalla pour Gladys Assistant : box, appareils du réseau, alarmes et règles.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Firewalla** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Les box Firewalla n'ont pas d'API locale publique : l'intégration les lit via l'**API Firewalla MSP** (accès cloud, transport `cloud`).

1. Dans votre compte Firewalla MSP, créez un jeton d'accès personnel (Paramètres du compte).
2. Dans l'onglet **Configuration**, saisissez votre **domaine MSP** (`nom.firewalla.net`) et le **jeton d'accès**. Le jeton n'est envoyé qu'à un hôte `firewalla.net`.
3. Si besoin, changez l'**intervalle de rafraîchissement** (60 à 3600 s, 300 par défaut).
4. Cliquez sur **Tester la connexion**, puis enregistrez.

## Utilisation

Dans l'onglet de découverte, ajoutez les appareils voulus :

- **Box Firewalla** : état en ligne et nombre d'alarmes actives.
- **Appareil du réseau** : connecté ou non.
- **Règle du pare-feu** : un interrupteur, allumé = active, éteint = en pause.

## Scènes et tableaux de bord

- **Déclencheurs** : _Alarme déclenchée_, _Box hors ligne_, _Nouvel appareil sur le réseau_ (filtre par box ; variables : message, nom de l'appareil, IP).
- **Actions** : _Mettre une règle en pause_, _Réactiver une règle_, _Rafraîchir les données Firewalla_ (sorties : alarmes actives, boxes en ligne).
- **Widget** _État de Firewalla_ : boxes en ligne, alarmes actives, appareils en ligne, règles en pause, et un bouton de rafraîchissement.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-firewalla/issues).
