# Dossier : brancher d'autres sources que Strava

Recherche du 4 déc. 2026, faite sur le web (pages officielles quand elles sortaient, sinon guides tiers). **Rien ici n'est testé** : avant chaque demande d'accès, relire la page officielle, ces conditions changent souvent.

## En un coup d'œil

| Source | Accès à demander ? | Pour qui | Données de séance | Coût | Statut de la recherche |
|---|---|---|---|---|---|
| **Apple Santé (HealthKit)** | Non, juste la permission de l'utilisateur | Tout le monde sur iPhone | Séances, fréquence cardiaque, trace GPS (selon la montre) | Aucun | Bien documenté par Apple |
| **Polar AccessLink** | Non : un compte Polar Flow suffit pour créer un client | Tout développeur | Séances en JSON, FIT, TCX, GPX | Non publié | Officiel, simple |
| **Wahoo Cloud API** | Oui : clé en bac à sable, puis approbation pour la production | Tout développeur | Séances + fichier FIT | Gratuit (accord API) | Process exact non confirmé |
| **Suunto Cloud API** | Oui : candidature « partner program » | Entreprises et organisations (pas d'usage perso) | Fichiers FIT | Gratuit d'après Suunto | Réponse sous ~2 semaines (source tierce) |
| **COROS Partner API** | Oui : formulaire + mail à api@coros.com | Plateformes établies avec des utilisateurs | OAuth, webhooks, GPX | Non publié | Docs privées après candidature |
| **Garmin Connect** | Oui : programme pour entreprises | Entreprises uniquement | Activités JSON et FIT | Évolue (voir plus bas) | **Incertain, à vérifier en premier** |
| **Whoop** | Déjà retiré de l'app | | | | À ne pas remettre |

## Par source

**Apple Santé (HealthKit).** Les données restent sur l'iPhone : aucune entreprise à convaincre, seulement la fenêtre de permission à l'utilisateur. Garmin, Polar, Coros, Suunto et d'autres y écrivent leurs séances via leur propre app, donc une seule intégration couvre plusieurs marques. On peut lire les séances (`HKWorkout`), le tracé GPS (`HKWorkoutRoute`) et la fréquence cardiaque. Limites : le détail dépend de ce que l'app de la montre écrit ; un gros trajet (100 km à vélo) fait énormément d'échantillons, donc lecture lourde ; la lecture des zones (FC, puissance) est annoncée avec iOS 27. Côté Expo, il faut un build natif (on l'a déjà avec TestFlight), pas Expo Go. Bibliothèque candidate : `@kingstinct/react-native-healthkit` (plugin Expo, `react-native-nitro-modules` requis, texte `NSHealthShareUsageDescription` obligatoire, demander l'autorisation avant toute lecture sinon plantage). **À vérifier** : qu'elle expose bien les tracés GPS. Ajouter une dépendance se discute (règle de la chaîne d'approvisionnement : version exacte, publiée depuis plus de deux semaines).

**Polar AccessLink v3.** La plus simple : tout utilisateur Polar Flow crée un client sur le site admin AccessLink, accepte la licence, puis le flux est : code d'autorisation, jeton, enregistrement de l'utilisateur, lecture. Les séances sont en JSON avec FIT, TCX et GPX en endpoints séparés. Pièges : seules les séances des 30 derniers jours sont renvoyées, et seulement celles envoyées **après** l'inscription de l'utilisateur chez nous (pas d'historique) ; l'utilisateur doit avoir accepté toutes les conditions Polar (sinon erreur 403). Contact : b2bhelpdesk@polar.com.

**Wahoo Cloud API.** OAuth 2.0, séances et fichiers FIT, webhooks (portée `offline_data`). On s'inscrit sur developers.wahooligan.com ; l'accès passe par l'accord API Wahoo puis une approbation de l'app pour sortir du bac à sable. Le détail d'une séance et l'URL du FIT demandent un appel par séance. Contact : wahooapi@wahoofitness.com.

**Suunto Cloud API (APIZone).** Candidature « partner program » sur suunto.com avec le sujet « Suunto Cloud API », signature de l'accord API, liste des développeurs. Pas d'accès à titre personnel. Données : fichiers FIT, OAuth2.

**COROS.** Candidature via la page « Submit an API Application » du support COROS et mail à api@coros.com. Réservé aux plateformes avec une base d'utilisateurs démontrée : **avec zéro utilisateur, on sera probablement refusé pour l'instant**. Une voie plus légère existe (serveur MCP avec OAuth 2.0 : activités, tours, notes d'entraînement), à explorer plus tard.

**Garmin Connect.** C'est la plus demandée et la plus floue. Garmin réserve son programme aux entreprises (pas d'usage perso), l'API d'activités est dans l'offre « Enterprise » avec conditions sur mesure, et des mentions de marque obligatoires. Les sources se contredisent sur l'état : un message de forum parle de **demandes nouvelles suspendues** pendant une refonte, un article de septembre 2026 évoque un gel après un procès avec Strava, et un blog tiers dit que le programme a rouvert avec un droit d'entrée et une facturation à l'utilisateur actif **à partir du 1er avril 2027**. Rien de tout ça n'est confirmé sur les pages Garmin. **Action : ouvrir la page du programme et lire l'état réel avant de rédiger quoi que ce soit.**

## Doublons

Une même sortie peut venir de deux sources (Strava + Apple Santé, par exemple). Règle à cadrer avant de coder : même sport, début à quelques minutes près, durée et distance proches, alors une seule séance. Garder la source la plus riche (flux et GPS) et noter les autres comme sources secondaires. Il faudra une colonne `source` et un identifiant externe par séance (à vérifier dans le schéma actuel).

## Ordre proposé

1. **Apple Santé** : aucun accès à attendre, couvre le plus de montres, à prototyper en premier.
2. **Polar** : se fait dans la journée (compte Flow + client), bon second.
3. **Wahoo** : inscription développeur gratuite, faisable en parallèle.
4. **Garmin** : lire l'état réel du programme ; si la candidature est ouverte, la déposer tôt.
5. **Suunto et COROS** : candidatures en attendant d'avoir des utilisateurs à montrer.

Question liée à cadrer : la plupart de ces programmes demandent une entité (entreprise ou association) et une politique de confidentialité en ligne. La nôtre existe (`docs/POLITIQUE_CONFIDENTIALITE.md`) mais doit être publiée à une adresse publique.

## Sources

- Garmin : https://developer.garmin.com/gc-developer-program/program-faq et https://developer.garmin.com/gc-developer-program/enterprise/activity-api/
- Polar : https://polar.com/accesslink-api
- COROS : https://support.coros.com/hc/en-us/articles/17085887816340-Submit-an-API-Application
- Suunto : https://apizone.suunto.com/faq
- Wahoo : https://au.wahoofitness.com/wahoo-api-agreement
- Apple : https://developer.apple.com/documentation/healthkit/reading-route-data
