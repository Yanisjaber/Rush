# Dossier : brancher d'autres sources que Strava

Recherche du 4 déc. 2026. Chaque info renvoie à une source `[n]` listée en bas, marquée **officielle** (page du fabricant ou d'Apple) ou **tierce** (blog, guide, forum). **Rien n'est testé.** Avant chaque demande d'accès, relire la page officielle : ces conditions changent souvent. Ce qui est dit sans `[n]` vient de moi, pas d'une source.

## En un coup d'œil

| Source | Accès à demander ? | Pour qui | Données de séance | Coût |
|---|---|---|---|---|
| **Apple Santé** | Non, permission de l'utilisateur [11] | Tout iPhone | Séances, tracé GPS, fréquence cardiaque [11][12] | Aucun |
| **Polar AccessLink** | Non : compte Polar Flow + client [5] | Tout développeur | JSON, FIT, TCX, GPX [5] | Non publié |
| **Wahoo** | Oui : bac à sable puis approbation [9][10] | Développeurs | Séances + FIT [10] | Gratuit [9] |
| **Suunto** | Oui : candidature partenaire [7] | Entreprises, pas d'usage perso [7] | FIT [7] | Gratuit d'après Suunto [7] |
| **COROS** | Oui : formulaire + mail [6] | Plateformes établies [6] | OAuth, webhooks, GPX [6] | Non publié [6] |
| **Garmin** | Oui : programme entreprise [1][2] | Entreprises [1] | Activités JSON et FIT [2] | Flou [3][4] |
| **Whoop** | Déjà retiré de l'app | | | |

## Par source

### Apple Santé (HealthKit)
- Les données restent sur l'iPhone : l'app demande la permission à l'utilisateur, aucune entreprise à convaincre (déduction : HealthKit est local).
- On peut lire le tracé GPS d'une séance de marche, course ou vélo (`HKWorkoutRoute`) [11], et les séances (`HKWorkout`) [12].
- Les zones de fréquence cardiaque et de puissance demandent l'autorisation sur séances, FC et puissance ; la page Apple les rattache à iOS 27 [13].
- Les très longues séances (100 km à vélo) font énormément d'échantillons : lecture lourde [14].
- Expo : `react-native-health` ne marche pas dans Expo Go, il faut un build natif [15]. `@kingstinct/react-native-healthkit` a un plugin Expo, demande `react-native-nitro-modules`, le texte `NSHealthShareUsageDescription`, et plante si on lit avant d'avoir demandé l'autorisation [16].
- **À vérifier** : que cette bibliothèque expose les tracés GPS (non confirmé par la recherche).
- Que Garmin, Polar, Coros et Suunto écrivent leurs séances dans Apple Santé est ma connaissance générale, pas une source trouvée ici. Le détail (FC, GPS) dépend de ce que chaque app écrit.

### Polar AccessLink v3
- Tout utilisateur Polar Flow crée un client sur le site admin AccessLink [5][17].
- Étapes : code d'autorisation, jeton, enregistrement de l'utilisateur, lecture [5].
- `GET /v3/exercises` : seulement les séances des **30 derniers jours** et envoyées **après** l'inscription de l'utilisateur ; FIT, TCX et GPX en endpoints séparés [5].
- Erreur 403 si l'utilisateur n'a pas accepté toutes les conditions Polar [17]. TLS obligatoire. Contact : b2bhelpdesk@polar.com [5].

### Wahoo Cloud API
- OAuth 2.0, séances et fichiers FIT [10]. Inscription de l'app sur developers.wahooligan.com [10].
- Accès encadré par l'accord API et une approbation qui fait passer du bac à sable à la production [10]. L'accord dit l'accès gratuit pour l'instant [9].
- Détail d'une séance et URL du FIT : un appel par séance [10]. Webhooks : portée `offline_data` [10].
- Contact : wahooapi@wahoofitness.com [9]. Le processus exact n'a pas été confirmé sur une page officielle.

### Suunto Cloud API (APIZone)
- Pour les entreprises et organisations, pas d'usage personnel [7].
- Candidature « partner program » sur suunto.com, sujet « Suunto Cloud API », accord à signer, liste des développeurs [7].
- Réponse sous environ deux semaines : source tierce [8], non confirmé par Suunto.
- Données : fichiers FIT, OAuth2. Suunto dit ne pas facturer l'API [7].

### COROS Partner API
- Candidature via la page « Submit an API Application » et mail à api@coros.com [6].
- Cible les plateformes établies, avec une base d'utilisateurs démontrée [6][18]. Docs privées après candidature, tarifs non publiés [18].
- Voie plus légère : serveur MCP avec OAuth 2.0 (activités, tours, notes) [6].

### Garmin Connect
- Programme réservé aux usages professionnels, sans frais de licence, mais certaines métriques peuvent exiger une licence ou un minimum d'appareils [1].
- Offre « Personal » (activités et santé) et offre « Enterprise » qui inclut l'API d'activités, avec conditions sur mesure [2]. Accès par étapes : environnement d'évaluation après approbation, puis consentement de chaque utilisateur [2].
- Mention « Garmin » obligatoire quand les données sortent de l'app [19].
- **État flou, les sources se contredisent** : un message de forum parle de demandes nouvelles suspendues pendant une refonte [20] ; un article de septembre 2026 évoque un gel après le procès avec Strava [3] ; un blog tiers dit que le programme a rouvert avec droit d'entrée et facturation à l'utilisateur actif à partir du 1er avril 2027 [4]. Rien de confirmé sur les pages Garmin.
- **Action : lire l'état réel sur la page du programme avant d'écrire quoi que ce soit.**

## Doublons (idée à valider, pas une source)
Une même sortie peut arriver de deux sources. Règle à cadrer : même sport, début à quelques minutes près, durée et distance proches, alors une seule séance. Garder la source la plus riche (flux, GPS), noter les autres. Il faudra vérifier dans le schéma si on stocke déjà une source et un identifiant externe par séance.

## Ordre proposé (mon avis)
1. Apple Santé : rien à attendre, couvre le plus de montres.
2. Polar : faisable dans la journée.
3. Wahoo : inscription gratuite, en parallèle.
4. Garmin : lire l'état réel, déposer tôt si c'est ouvert.
5. Suunto et COROS : candidatures quand on aura des utilisateurs à montrer.

Les programmes demandent souvent une entité (entreprise ou association) et une politique de confidentialité publique : la nôtre (`docs/POLITIQUE_CONFIDENTIALITE.md`) existe en fichier mais n'est pas encore en ligne.

## Références

**Garmin**
1. [officielle] FAQ du programme : https://developer.garmin.com/gc-developer-program/program-faq
2. [officielle] Activity API (offre Enterprise) : https://developer.garmin.com/gc-developer-program/enterprise/activity-api/ et vue d'ensemble : https://developer.garmin.com/gc-developer-program/overview
3. [tierce] Gel de l'API après le procès Strava, sept. 2026 : https://the5krunner.com/2026/09/14/garmin-developer-api-access-paused/
4. [tierce] Réouverture et facturation 2027 : https://openwearables.io/blog/garmin-connect-developer-program-reopened.md
19. [officielle] Règles de marque : https://developer.garmin.com/downloads/brand/Garmin-Developer-API-Brand-Guidelines.pdf
20. [tierce, forum Garmin] Demandes suspendues : https://forums.garmin.com/developer/fit-sdk/f/discussion/435484/developer-onboarding-blocked/2054626

**Polar**
5. [officielle] AccessLink API : https://polar.com/accesslink-api
17. [tierce] Guide d'intégration : https://nirmitee.io/blog/polar-api-integration-guide/

**COROS**
6. [officielle] Soumettre une demande d'API : https://support.coros.com/hc/en-us/articles/17085887816340-Submit-an-API-Application
18. [tierce] Guide d'intégration : https://nirmitee.io/blog/coros-api-integration-guide/

**Suunto**
7. [officielle] FAQ APIZone : https://apizone.suunto.com/faq
8. [tierce] Guide d'intégration : https://nirmitee.io/blog/suunto-api-integration-guide/

**Wahoo**
9. [officielle] Accord API : https://au.wahoofitness.com/wahoo-api-agreement
10. [tierce] Fiche de l'API : https://apis.io/providers/wahoo/

**Apple et Expo**
11. [officielle] Lire les données de parcours : https://developer.apple.com/documentation/healthkit/reading-route-data
12. [officielle] Séances et anneaux d'activité : https://developer.apple.com/documentation/healthkit/workouts-and-activity-rings
13. [officielle] Zones d'une séance : https://developer.apple.com/documentation/healthkit/accessing-workout-zone-data
14. [officielle, forum développeurs] Séances très longues : https://developer.apple.com/forums/thread/802293
15. [tierce] react-native-health : https://www.npmjs.com/package/react-native-health-module
16. [tierce] @kingstinct/react-native-healthkit : https://cdn.jsdelivr.net/npm/@kingstinct/react-native-healthkit@14.0.1/README.md
