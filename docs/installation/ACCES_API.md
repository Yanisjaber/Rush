# Accès API : les 64 sources de l'écran Connexions

Recherche du 7 déc. 2026, une recherche web par marque. **Rien n'est testé.** Je n'ai pas ouvert chaque page officielle : beaucoup d'infos viennent de forums, de blogs ou d'agrégateurs, et ces conditions changent souvent. Avant chaque demande, relire la page officielle (lien en face). Les six grandes (Apple Santé, Polar, Wahoo, Suunto, COROS, Garmin) sont détaillées dans `SOURCES_ACTIVITES.md` : ici, un résumé et ce qui a changé depuis.

Colonne **Confiance** : *officielle* = page du fabricant ou de la plateforme dans les résultats ; *tierce* = forum, blog, agrégateur ; *rien* = je n'ai rien trouvé, donc ne pas conclure.

## La stratégie en quatre phrases

1. **Beaucoup de marques n'ont aucune API** : leurs données arrivent chez nous par **Apple Santé** (iPhone) ou **Health Connect** (Android), ou par **Strava** et **Intervals.icu** qui servent de relais. Une seule intégration Apple Santé couvre donc des dizaines de marques.
2. **Dix marques s'ouvrent sans demander l'avis de personne** (inscription gratuite) : Polar, Withings, Oura, Whoop, Hevy, Intervals.icu, Ride with GPS, Runalyze, Concept2, Apple Santé. C'est là qu'on commence.
3. **Le reste demande un dossier** (Wahoo, Suunto, COROS, Garmin entreprise, TrainingPeaks, Zwift, Huawei, Samsung, Komoot) : formulaire, entreprise, politique de confidentialité en ligne, parfois des semaines. À déposer tôt, en parallèle.
4. **Trois API sont en train de mourir** : Google Fit, Fitbit Web API (remplacée par la Google Health API) et Adidas Running. On ne construit rien dessus.

Pas de passage par un agrégateur (Terra, Thryve, Vital, Sahha…) tant qu'on peut l'éviter : ils sont payants, et les données de santé de nos utilisateurs passeraient chez un tiers de plus, ce qui se paie en politique de confidentialité.

## A. Ouvert tout de suite (inscription gratuite, sans validation lourde)

| Source | Ce qu'il faut faire | Limites à connaître | Confiance |
|---|---|---|---|
| **Apple Santé** | Rien à demander : permission de l'utilisateur, build natif Expo | Voir `SOURCES_ACTIVITES.md` | officielle |
| **Health Connect** (Android) | Rien à demander : permission sur le téléphone, pas d'OAuth. Déclaration « apps de santé » dans la Play Console | Les permissions exactes (séances, FC, tracé) varient selon les pages : les relire. Lire un tracé GPS créé par une autre app est interdit en arrière-plan [1][2] | officielle |
| **Polar** | Compte Polar Flow, créer un client AccessLink | 30 derniers jours seulement, voir `SOURCES_ACTIVITES.md` | officielle |
| **Withings** | Compte développeur gratuit sur le Partner Hub, choisir « cloud public » et « Public API » | **Une seule app partenaire par compte** ; pas de contrat pour l'API publique [3] | tierce (Home Assistant) + officielle |
| **Oura** | Créer une application API sur `cloud.ouraring.com/oauth/applications`, puis OAuth2 | **10 utilisateurs maximum** tant qu'Oura n'a pas approuvé l'app ; les jetons personnels sont retirés depuis déc. 2025 d'après leur spec [4] | officielle |
| **Whoop** | Compte sur `developer.whoop.com`, OAuth2 (sommeil, récupération, séances, cycles, webhooks) | Il faut posséder un appareil Whoop ; gratuit « pour l'instant » ; les activités « Recovery » ne sortent pas par l'endpoint des séances [5]. Dans le dossier `SOURCES_ACTIVITES.md` : Whoop est déjà retiré de l'app, à reconfirmer | officielle + tierce |
| **Hevy** | Abonnement **Hevy Pro**, puis clé générée dans les réglages web | La clé est personnelle : bien pour tester, pas pour des utilisateurs qui n'ont pas Pro. Pas de page développeur officielle trouvée [6] | tierce |
| **Intervals.icu** | Clé API dans « Developer Settings » (auth Basic, utilisateur `API_KEY`) ; OAuth sur demande via `intervals.icu/oauth/apply` ou message privé à l'auteur | Pas de refresh token ; l'OAuth ne donne que les données de l'athlète qui autorise [7] | officielle (forum de l'éditeur) |
| **Ride with GPS** | Créer un client API soi-même dans les réglages, OAuth2 | Aucune approbation ni plan payant d'après leurs conditions ; contact : developers@ridewithgps.com [8] | officielle |
| **Runalyze** | Jeton « Personal API » dans les réglages (date d'expiration obligatoire) | Lecture surtout pour les comptes Supporter ou Premium ; l'API « apps publiques » n'est pas ouverte aux usages privés [9] | officielle |
| **Concept2** (rameur, ski, vélo) | Compte Logbook, clé sur `log.concept2.com/developers`, développer sur `log-dev.concept2.com`, puis demander l'approbation pour le serveur réel | Approbation avant le live [10] | officielle |
| **Garmin « Personal »** (nouveau, oct. 2026) | Clé créée dans les réglages Garmin Connect, sans approbation d'après deux sites | **Pour ses propres données seulement** : pas pour servir d'autres personnes ; pas d'historique, livraison en push ; Garmin retire aussi des champs (VO2 max, temps de récupération) [11]. Utile pour tester ton compte, pas pour l'app | tierce (à lire sur `developer.garmin.com`) |
| **Strava** | Déjà branché | Voir `A_FAIRE.md` (politique API, IA interdite) | officielle |

## B. Sur demande (formulaire, partenariat, ou entreprise exigée)

| Source | Procédure | Détail | Confiance |
|---|---|---|---|
| **Wahoo** | Bac à sable puis approbation, `developers.wahooligan.com`, wahooapi@wahoofitness.com | `SOURCES_ACTIVITES.md` | tierce + officielle |
| **Suunto** | Candidature « partner program », entreprises seulement | `SOURCES_ACTIVITES.md` | officielle |
| **COROS** | Formulaire « Submit an API Application » + mail api@coros.com | Plateformes établies | officielle |
| **Garmin « Enterprise »** | Programme développeur Garmin, accès par étapes | **Statut flou** : fermé depuis mars 2026 d'après un site, rouvert en oct. 2026 avec droit d'entrée d'après d'autres [11]. À lire sur la page Garmin avant d'écrire | tierce |
| **TrainingPeaks** | Formulaire `api.trainingpeaks.com/request-access`, **entreprise ou appareil commercial**, pas d'usage perso, réponse annoncée en 7 à 10 jours [12] | Docs sur GitHub (`TrainingPeaks/PartnersAPI`) | officielle |
| **Zwift** | « Training API » (ex Training Connections), formulaire partenaire, gratuit | Réponses lentes : des demandeurs sans réponse, une pause annoncée « jusqu'au printemps » sur le forum. Pas d'API publique [13] | tierce (forum Zwift) |
| **Komoot** | Partenariat B2B (`komoot.de/b2b/connect` d'après un site tiers) | Un développeur sans réponse après le premier échange. La doc OAuth2 existe mais ne dit pas comment candidater [14] | tierce |
| **Huawei Santé** | Compte développeur Huawei, activer Account Kit puis Health Kit dans AppGallery Connect, demander chaque « scope », l'utilisateur doit autoriser dans Huawei Health | Étape de code d'autorisation en plus. Pas lu la page officielle de candidature [15] | tierce |
| **Samsung Santé** | **Samsung Health Data SDK**, demande de partenariat pour distribuer l'app et pour écrire | Ancien SDK retiré le 31 juil. 2025. Android 10+. La page du programme partenaire dit ne plus accepter de candidatures : à confirmer [16] | officielle (forum Samsung) |
| **Amazfit / Zepp** | « Zepp Open Platform », partenaire | Pas trouvé la page de candidature. Alternative : lire ce que Zepp écrit dans Apple Santé / Health Connect (sens unique d'après un article de 2025) [17] | tierce |
| **Fitbit** | **Google Health API** (remplace la Fitbit Web API) : OAuth Google, **toutes les permissions sont « restreintes »**, donc revue confidentialité et sécurité | Fitbit Web API : fin de support le 30 sept. 2026, coupure fin oct. ou début nov. : **ne rien construire dessus** [18] | officielle |
| **MapMyRun / MapMyFitness** | Inscription au portail développeur (Outside Interactive), clé donnée après approbation | Portail : `developer.mapmyfitness.com` ; je n'ai pas trouvé si les nouvelles demandes sont acceptées [19] | tierce |
| **Runkeeper** | Portail `developer.runkeeper.com/healthgraph` d'après des docs anciennes | Je n'ai rien qui prouve que l'inscription est encore ouverte [20] | tierce |
| **Hammerhead Karoo** | SDK d'extensions Android (`karoo-ext`) : c'est pour faire tourner une app **sur** le compteur, pas pour lire des sorties dans le cloud. Contrat de licence SDK avec SRAM | Ne règle pas notre besoin de lecture de séances [21] | officielle |
| **Lezyne** | Une page vendeur parle d'une API sur devis ; Lezyne n'a rien confirmé dans mes résultats | À demander par mail au support [22] | tierce |
| **Decathlon Coach / Connect** | Un site tiers évoque un portail développeur ; rien d'officiel confirmé | Contacter l'équipe digitale de Decathlon [23] | tierce |
| **Nike Run Club** | Pas d'API publique ; seulement des clients non officiels qui peuvent casser | Passer par Apple Santé / Health Connect [24] | tierce |

## C. Pas d'API pour nous : on passe par Apple Santé, Health Connect ou Strava

Dans la plupart de ces cas, l'utilisateur synchronise déjà son app avec Strava, TrainingPeaks, Apple Santé ou Health Connect. Notre app les lit à cet endroit, et la tuile de l'écran Connexions pourra dire « via Apple Santé » ou « via Strava » au lieu de « Bientôt ».

| Source | Ce que j'ai trouvé | Relais probable |
|---|---|---|
| **Xiaomi** (Mi Fitness) | Pas d'API développeur officielle ; écrit dans Health Connect [25] | Health Connect |
| **Adidas Running (Runtastic)** | L'accès API a été **coupé le 30 juin 2025** d'après un blog tiers [26] | Strava, Apple Santé |
| **AllTrails** | Pas d'API publique ; seulement un programme gratuit pour agences et associations (`publiclands@alltrails.com`) [27] | Aucun pour des séances |
| **Wikiloc** | Rien trouvé ; support@wikiloc.com | Export GPX/FIT à la main |
| **Relive** | Page développeur : **n'accepte plus de nouveaux partenaires** [28] | Aucun |
| **TrainerRoad** | Pas d'API, « pas de projet » d'après un employé sur leur forum ; partage des séances terminées vers d'autres plateformes (Connexions) [29] | Strava, TrainingPeaks, Intervals.icu |
| **Rouvy** | Aucun portail développeur ; liste des partenaires (Strava, Wahoo, TrainingPeaks, Xert) [30] | Strava, TrainingPeaks |
| **MyWhoosh** | Pas d'API publique ; un dev tiers a fait une synchro Intervals.icu, un contact avec MyWhoosh est resté sans suite [31] | Strava, Intervals.icu |
| **Peloton** | Aucune API publique ni programme ; uniquement des clients non officiels [32] | Apple Santé, Garmin Connect, Fitbit |
| **Stryd** | Pas d'API développeur. Le temps de puissance ne passe pas dans Apple Santé ; Stryd envoie à TrainingPeaks et Amazfit [33] | TrainingPeaks, Strava |
| **iGPSPORT** | Un fil du forum Intervals.icu dit qu'iGPSPORT fournit une API ; rien d'officiel ni de procédure trouvés ; envoie à Strava et TrainingPeaks depuis son app [34] | Strava, TrainingPeaks |
| **Bryton** | Rien d'officiel ; son app envoie à Strava, TrainingPeaks, Komoot ; contact support@brytonsport.com [35] | Strava |
| **Sigma** | Aucune API publique trouvée ; Sigma Cloud relie son logiciel et son app [36] | Strava |
| **Stages** | Aucune API trouvée ; liens vers Strava, TrainingPeaks, Komoot, RWGPS, TrainerRoad, Relive [37] | Strava, TrainingPeaks |
| **Swim.com** | Pas de programme développeur trouvé ; lit et écrit dans Apple Santé [38] | Apple Santé |
| **Strong** | Pas d'API ; export CSV ; Health Connect sur Android [39] | Health Connect |
| **Fitbod** | Pas d'API ; échange dans les deux sens avec Apple Santé [39] | Apple Santé |
| **JEFIT** | Pas d'API ; export des données depuis le site, synchro Apple Santé [39] | Apple Santé |
| **Elite HRV** | Rien trouvé ; échange avec Apple Santé (SDNN, FC repos) [40] | Apple Santé |
| **HRV4Training** | Rien trouvé ; export par e-mail ; seul le SDNN va dans Apple Santé [40] | Apple Santé |
| **MyFitnessPal** | **Fermé** : « nous n'acceptons plus de demandes d'accès à l'API » d'après des sources tierces ; partners@myfitnesspal.com pour un partenariat [41] | Apple Santé (nutrition) |
| **Cronometer** | Pas d'API publique ; réservé à quelques partenaires (Everfit, Kalix, Practice Better) [42] | Apple Santé |
| **Yazio** | Aucun programme ; seulement l'API privée de l'app, utilisée par des projets non officiels, ce qui contredit leurs conditions [43] | Apple Santé |
| **HYROX** | Pas d'API. Mise en demeure envoyée à au moins huit sites et apps qui copiaient les résultats (oct. 2026) : **ne pas aspirer `results.hyrox.com`** ; une API payante indépendante existe [44] | Saisie à la main, ou demande écrite à HYROX |
| **Google Fit** | API **abandonnée en 2026**, sans équivalent REST ; Google renvoie vers Health Connect et la Google Health API [45] | Health Connect |

## D. Rien d'assez solide : à vérifier avant de promettre

Aucune info trouvée, ou un résultat qui ne parlait pas de la bonne marque. Ne pas les afficher comme « bientôt » sans en avoir parlé à la marque.

- **Virtuafood**, **Magene**, **Coospo**, **Sleep Cycle**, **Swimmo**, **Xert**, **Final Surge** : aucune page trouvée sur un accès développeur.
- **Form**, **Finis**, **MySwimPro** : rien sur une API. Pour Form : le support dit que les nages partent vers Strava, Apple Santé, Final Surge et Intervals.icu [46].

## Ordre proposé (mon avis)

1. **Apple Santé** (déjà dans le plan) : débloque d'un coup Nike, Xiaomi, Zepp, Fitbod, JEFIT, Swim.com, Elite HRV, HRV4Training, nutrition… à condition que ces apps écrivent bien les données dans Santé (à vérifier marque par marque, voir `SOURCES_ACTIVITES.md`).
2. **Polar, Withings, Oura, Whoop** : toutes en accès direct, de la même forme (OAuth2 + webhooks), donc un seul chantier de code.
3. **Intervals.icu** : une clé API suffit pour les tests ; l'OAuth se demande en message privé. Il sert de relais pour Zwift, MyWhoosh, iGPSPORT et d'autres, mais c'est un service géré par une personne : prévoir qu'il s'arrête.
4. **Hevy** : la clé est liée à l'abonnement Pro de l'utilisateur, donc réservé à ceux qui l'ont.
5. **Déposer en parallèle** les dossiers lents : Wahoo, Suunto, COROS, TrainingPeaks, Zwift, Huawei, Samsung, Garmin entreprise. Il faut au moins une **politique de confidentialité en ligne** et, pour la plupart, une entité (association ou entreprise).
6. **Health Connect** pour Android quand Android sera ouvert.

## Ce qui reste flou, à ne pas oublier

- Nombre d'utilisateurs avant revue : Oura (10), Strava (voir `A_FAIRE.md`). Avec une beta TestFlight, on les atteint vite.
- **Strava interdit d'envoyer ses données à une IA** (voir `A_FAIRE.md`). Les autres sources ont leurs propres conditions : **relire pour chacune la clause « IA / apprentissage / transfert à un tiers »** avant de les donner au Coach. Je n'ai lu aucune de ces clauses ici.
- Garmin demande d'afficher « Garmin » quand les données sortent de l'app (`SOURCES_ACTIVITES.md`) ; chaque marque a sa charte de logo : les relire avant de publier (même point que pour les logos de l'écran Connexions).
- Les dates de 2026 (Garmin rouvert, Fitbit coupé, HYROX, Adidas) viennent de sites tiers pour la plupart : les confirmer sur les pages officielles.

## Références

Aucune n'est un document que j'ai ouvert en entier : ce sont les résultats de recherche du 7 déc. 2026. [officielle] = site du fabricant ou de la plateforme ; [tierce] = le reste.

1. [officielle] Permissions Health Connect (tracé, séances, FC) : https://developer.android.com/health-and-fitness/health-connect/features/exercise-routes
2. [officielle] Déclaration Play « apps de santé » : https://support.google.com/googleplay/android-developer/answer/12991134
3. [officielle] Withings, créer son compte développeur : https://developer.withings.com/developer-guide/v3/integration-guide/public-health-data-api/developer-account/create-your-accesses-no-medical-cloud ; [tierce] Home Assistant : https://www.home-assistant.io/integrations/withings/
4. [officielle] Oura, authentification : https://cloud.ouraring.com/docs/authentication
5. [officielle] Whoop, plateforme développeur : https://developer.whoop.com/docs/introduction ; [tierce] limites : https://tryterra.co/blog/whoop-api-data-access-permissions-limitations-2026
6. [tierce] Hevy API : https://www.fitnesssyncer.com/support/hevy et https://help.hevyapp.com/hc/en-us/articles/33737841375383
7. [officielle] Intervals.icu : https://www.intervals.icu/features/open-api/ et https://forum.intervals.icu/t/intervals-icu-oauth-support/2759
8. [officielle] Ride with GPS : https://ridewithgps.com/api/v1/doc/authentication
9. [officielle] Runalyze : https://runalyze.com/help/article/personal-api
10. [officielle] Concept2 : https://log.concept2.com/developers/documentation
11. [tierce] Garmin Personal : https://the5krunner.com/2026/10/22/garmin-personal-api/ et https://idevice.com/garmin-reopens-its-connect-api-with-free-personal-keys-and-a-fee-for-big-apps.md ; [officielle] https://developer.garmin.com/gc-developer-program/overview
12. [officielle] TrainingPeaks : https://help.trainingpeaks.com/hc/en-us/articles/234441128-TrainingPeaks-API et https://github.com/TrainingPeaks/PartnersAPI
13. [tierce] Zwift Training API : https://zwiftinsider.com/tsoz-closer-look-training-connections et https://forums.zwift.com/t/training-connections-api-how-does-a-coaching-platform-actually-apply-in-2026/671308
14. [officielle] Komoot OAuth2 : https://static.komoot.de/doc/auth/oauth2.html ; [tierce] https://opentoall.onrender.com/issue/282/
15. [tierce] Huawei Health Kit : https://developer.huawei.com/consumer/en/hms/huaweihealth/ (page officielle, landing seulement)
16. [officielle] Samsung Health Data SDK : https://developer.samsung.com/health/data et https://developer.samsung.com/health/data/process.html
17. [tierce] Zepp : https://gadgetsandwearables.com/2026/10/16/amazfit-zeppbridge-chatgpt-ai-coaching/
18. [officielle] Google Health API : https://developers.google.com/health/about et https://developers.google.com/health/migration
19. [tierce] MapMyFitness : https://developer.mapmyfitness.com/blog et https://www.outsideinc.com/api-terms-of-service/
20. [tierce] Runkeeper : https://thenextweb.com/news/runkeeper-opens-its-api-allowing-3rd-parties-to-tap-into-the-health-graph (2011)
21. [officielle] Hammerhead : https://support.hammerhead.io/hc/en-us/articles/53739708787099-Extensions-Self-Service-for-Developers
22. [tierce] Lezyne : https://sportsfirst.net/sportsapi/lezyne
23. [tierce] Decathlon : https://tryterra.co/integrations/decathlon
24. [tierce] Nike : https://glama.ai/mcp/servers/a7v9c06gp5
25. [officielle] Xiaomi : https://www.mi.com/global/support/faq/details/KA-517372/
26. [tierce] Adidas : https://blog.smashrun.com/?p=4037
27. [officielle] AllTrails Public Lands : https://publiclands.alltrails.com/
28. [officielle] Relive : https://www.relive.com/developers
29. [officielle] TrainerRoad : https://support.trainerroad.com/hc/en-us/articles/33795416138139-Syncing-TrainerRoad-With-Third-Party-Platforms ; [tierce] https://www.trainerroad.com/forum/t/api-access-possible/52509
30. [officielle] Rouvy : https://rouvy.com/fr/integrations
31. [tierce] MyWhoosh : https://forum.intervals.icu/t/mywhoosh-integration/79532/2
32. [tierce] Peloton : https://apis.io/providers/peloton/
33. [officielle] Stryd : https://help.stryd.com/en/articles/6879633-stryd-and-third-party-data-fields-on-the-garmin-watch
34. [officielle] iGPSPORT / TrainingPeaks : https://www.trainingpeaks.com/partners/igpsport/ ; [tierce] https://forum.intervals.icu/t/request-to-add-igpsport-integration/91944
35. [tierce] Bryton : https://tryterra.co/integrations/brytonsport
36. [tierce] Sigma : https://sigma.bike/product/sigma-cloud/
37. [officielle] Stages : https://manuals.stagescycling.com/en/dash-m50-l50/user-manual/stages-cycling-app/third-party-apps/
38. [tierce] Swim.com : https://blog.swim.com/?p=466
39. [officielle] Fitbod : https://help.fitbod.me/hc/en-us/sections/35305345636375-Integrations ; JEFIT : https://www.jefit.com/features/apple-health
40. [officielle] Elite HRV : https://help.elitehrv.com/article/281-3rd-party-integration-troubleshooting
41. [tierce] MyFitnessPal : https://nirmitee.io/blog/myfitnesspal-api-integration-guide/ et https://apis.io/security/myfitnesspal/myfitnesspal-authentication/
42. [officielle] Cronometer : https://cronometer.com/blog/cronometer-pro-faq/
43. [tierce] Yazio : https://feedback-en.yazio.com/suggestions/713173/a-public-api-andor-mcp-server-integration
44. [tierce] HYROX : https://the5krunner.com/2026/10/15/hyrox-cease-and-desist-scrapers/
45. [officielle] Google Fit : https://developer.android.com/health-and-fitness/health-connect/migration/fit
46. [officielle] Form : https://support.formswim.com/hc/en-us/articles/360033565014
