# Rush : ce qui reste à faire

Liste unique, tenue par Yanis et Claude. Créée le 13 nov. 2026 à partir des docs et des notes de Claude.
Cette liste évolue en fonction de l'avancement de l'app.

## Comment lire cette liste

Chaque tâche porte une étiquette : `**importance/10 · durée en jours**`.

- **Importance** : 10 = l'app ne peut pas sortir sans, 7-9 = nécessaire pour une bonne première version, 4-6 = utile, 1-3 = confort ou plus tard.
- **Durée** : en « jours de travail » (une journée où on avance sur Rush, le rythme réel depuis le 13 oct. est d'environ 5 jours par semaine). Ce sont des ordres de grandeur, je les affine en cours de route.
- **Version de sortie** = toutes les tâches notées **7/10 ou plus** (hors section « Après la sortie »).
- Quand je termine une tâche : je coche `[x]`, puis je lance `node docs/estimer-a-faire.mjs`, qui recalcule l'estimation ci-dessous. Quand on ajoute une tâche, on lui met son étiquette.

<!-- ESTIMATION:DEBUT -->
## Estimation de la sortie (calculée par `node docs/estimer-a-faire.mjs`)

Mise à jour : **8 décembre 2026**. Rythme supposé : 5 jours de travail par semaine.

- **Version de sortie** (tâches ≥ 7/10) : **52,7 jours** restants (25,9 j déjà faits).
- **Sortie estimée : 20 février 2027** si tout se passe bien.
- **Fourchette prudente : 12 avril 2027** (durées ×1.5 + 14 jours pour Apple, les accès API, le domaine…).
- Le reste (tâches < 7/10) : 58,7 jours, à faire après la sortie ou si on a de la marge. « Après la sortie » : 26 jours.
- Tâches : 64 restantes, 34 faites.

Où part le temps de la version de sortie :

| Thème | Jours restants (≥ 7/10) |
|---|---|
| 6. Écran d'une sortie | 12,5 j |
| 9. Sources d'activités | 9,5 j |
| 8. Profil, Paramètres et Santé | 9 j |
| 4. Accueil et widgets | 8 j |
| 3. Coach IA | 7,5 j |
| 10. Qualité | 3,5 j |
| 1. Publication et légal | 1,2 j |
| 2. Compte et sécurité | 1 j |
| 7. Bilan et zones | 0,5 j |

Historique (une ligne par recalcul) :

| Date | Sortie : jours restants | Tout : jours restants | Sortie estimée | Fourchette prudente |
|---|---|---|---|---|
| 2026-11-13 | 66 j | 129,4 j | 14 février 2027 | 15 avril 2027 |
| 2026-12-04 | 58,3 j | 121,5 j | 24 février 2027 | 20 avril 2027 |
| 2026-12-06 | 56,8 j | 119,7 j | 24 février 2027 | 19 avril 2027 |
| 2026-12-07 | 56,7 j | 119,4 j | 25 février 2027 | 19 avril 2027 |
| 2026-12-08 | 52,7 j | 111,4 j | 20 février 2027 | 12 avril 2027 |
<!-- ESTIMATION:FIN -->

## 1. Publication et légal

- [x] **10/10 · 0,5 j** Remplacer `bundleIdentifier` et `package` provisoires (`TODO.rush`) dans `native/app.json` par les vrais identifiants, avant toute publication
- [x] **9/10 · 1 j** Rédiger une vraie politique de confidentialité (le Coach IA lit les données de santé et d'entraînement) et y faire mener « Confidentialité ». Exigée par Apple et Google
- [x] **9/10 · 0,5 j** Faire un point avant de pousser : plusieurs chantiers sont mergés en local sans push (Bilan par sport, Hyrox, natation, coach, avatar…), à sauvegarder sur GitHub (mot `yallah` requis)
- [ ] **8/10 · 0,5 j** E-mails de confirmation : avec un expéditeur Gmail ils finissent souvent en spams. Prendre un domaine à toi pour l'expéditeur (SMTP Brevo, SPF/DKIM)
- [ ] **7/10 · 0,5 j** Suivi des plantages : savoir quand l'app plante chez un utilisateur
- [x] **10/10 · 0,5 j** Première build TestFlight (4 déc.) : compte Apple Developer, EAS (`@yanisjaber/rush`, `eas.json`), certificats, envoi à App Store Connect, app installée sur l'iPhone de Yanis
- [x] **9/10 · 0,3 j** Deuxième build TestFlight : correctif du retour Strava (`rush://strava`), enregistreur de muscu, Profil sans avatar 3D. Fait : on en est à la 6e build (7 déc.)
- [ ] **9/10 · 0,2 j** Retester sur l'iPhone avec la dernière build : Strava, import GPX, mot de passe, export, muscu
- [x] **7/10 · 0,2 j** Historique git : `.strava_tokens.json` et `.whoop_tokens.json` effacés de tout l'historique publié (4 déc., après `yala`). Une copie neuve de GitHub n'en contient plus aucune trace (0 commit, 0 fichier). Contenu de `main` et de `claude/ia-coach` identique à avant, dépôt local recalé, anciens objets et sauvegardes supprimés. Reste seulement, si on veut une purge complète : demander au support GitHub d'effacer les anciens commits gardés par leur identifiant (`c1d15baf`, `ef4647ab`, `16859a3f`) ; 0 fork et 0 pull request, risque minime, jetons déjà révoqués

## 2. Compte et sécurité

- [x] **10/10 · 0,1 j** **(toi)** Révoquer la clé Anthropic collée dans le chat, en recréer une, mettre une limite de dépense
- [x] **10/10 · 0,1 j** **(toi)** Révoquer les jetons Strava et Whoop restés dans l'historique git (4 déc.)
- [ ] **9/10 · 1 j** Passer toute l'app en ultra sécurisé : **fait le 4 déc.** : RLS testée avec 2 comptes sur la vraie base (0 faille sur 30 tables), Edge Functions, secrets (2 inutiles supprimés), jetons révoqués, fichiers importés (bug GPX/TCX corrigé). **Reste** : (1) Coach IA : relire ce que chaque outil peut lire et les arguments que le modèle peut y mettre (premier regard : les lectures passent par la clé de l'utilisateur, donc la RLS s'applique ; la clé admin ne sert qu'à écrire la conversation et les compteurs) ; (2) logs des fonctions : **fait le 6 déc.** (`strava-ingest`, `strava-webhook`, `oauth-start` n'écrivent plus que des codes ; fonctions redéployées) ; (3) corriger ce qu'on a trouvé (`npm audit fix`, voir plus bas ; pas de plafond du Coach, décision du 7 déc.) ; (4) regard extérieur, facultatif (à cadrer : outil ou personne)
- [x] **9/10 · 2 j** Créer son compte directement dans l'app : l'écran de connexion renvoie encore vers le site (« Pas encore de compte ? Crée-le sur le site… / Ouvrir le site »). Inscription, confirmation par e-mail et retour dans l'app, sans navigateur. Écran neuf : 8 maquettes
- [x] **9/10 · 2,5 j** Section « Sécurité et données » des Paramètres : mot de passe (ancien revérifié, jauge et règles) et export (cases à cocher, fichier JSON + feuille de partage iOS) sont faits dans l'app, comme la confidentialité et la suppression de compte (maquette 4 choisie le 4 déc.)
- [x] **7/10 · 1 j** Base presque pleine (404/500 Mo) : trouver de la place (14 nov. : `daily_metrics` pesait 98 Mo pour 1 Mo de données, à cause de 2,1 millions de réécritures ; VACUUM FULL puis migration qui ne réécrit que les jours qui changent : base à 311 Mo). Reste surveillé : `activities` fait 293 Mo (streams)
- [x] **6/10 · 0,5 j** `npm audit` de `native/` : dry-run refait et décision prise le 4 déc. Le retrait de l'avatar 3D a ramené 13 failles à 6, aucune n'affecte l'iPhone. `npm audit fix` changerait 3 versions : `ws` 7.5.14 (publiée le 12 nov.), `terser` 5.51.4 (20 nov.), `cross-spawn` 7.1.2 (29 nov.), plus 40 paquets facultatifs d'autres systèmes (bruit du fichier de verrouillage). Règle des deux semaines : seule `ws` la respecte aujourd'hui. **Décision : ne rien appliquer avant le 13 déc.**
- [ ] **6/10 · 0,1 j** **À partir du 13 déc. 2026** : lancer `npm audit fix` dans `native/` (règle `ws`, `terser` et `cross-spawn`, versions toutes publiées depuis plus de 14 jours), vérifier types et tests, un commit à part. Revérifier d'abord l'âge des versions avec `npm view <paquet> time`
- [x] **3/10 · 0,2 j** Même bug de lecture GPX/TCX lente dans `app/` (gelé) : corrigé côté `native/` le 4 déc. (`elementsBalise`), à reporter si le site rouvre

## 3. Coach IA

- [x] **9/10 · 1 j** Même app pour tout le monde : selon les comptes, l'app s'affiche sans le Coach IA, ce qui donne l'impression de deux apps et c'est incompréhensible. Trouver pourquoi (accès, réglage ou drapeau par compte) et unifier
- [ ] **9/10 · 3 j** Finir le modèle de réflexion du Coach IA à la perfection (la façon dont il raisonne avant de répondre)
- [ ] **8/10 · 3 j** Faire toutes les fiches de connaissance du Coach IA (une fiche par sujet et par sport). Lister d'abord les fiches à écrire
- [ ] **7/10 · 1,5 j** Tests réels : débutant, vélo, natation (simulateur « Coach test »)
- [ ] **6/10 · 2 j** Onglet Coach : remplacer « Effacer » par un bouton « Préférences » qui permet à l'utilisateur de dicter un peu le comportement de l'IA (ton, niveau de détail…). Où on garde ces préférences et comment elles arrivent au coach, à cadrer ; 8 maquettes. Si « Effacer » reste utile, lui trouver une autre place
- [ ] **6/10 · 2 j** Historique de conversation avec le coach (garder, rouvrir, nouvelle conversation, supprimer). À cadrer ; lié à « Effacer » ; 8 maquettes
- [ ] **6/10 · 2 j** Imprévus (moins de temps, fatigue, compétition qui bouge)
- [ ] **6/10 · 1,5 j** Message proactif à l'ouverture de l'onglet Coach ; détecter les allures trop faciles ou trop dures
- [ ] **6/10 · 1 j** 8 maquettes : écran d'accord de partage + réglages
- [ ] **6/10 · 1 j** La regarder sur plusieurs vraies sorties (footing, longue, fractionné, vélo) et corriger les phrases
- [ ] **5/10 · 2 j** Plan de préparation triathlon (enchaînement des 3 sports)
- [ ] **5/10 · 1,5 j** Modifier la durée d'une séance ; créer une compétition ou un objectif depuis le coach
- [ ] **5/10 · 1 j** Comparer Haiku et Sonnet sur 1 000-2 000 cas
- [ ] **5/10 · 2 j** Réactions du corps plus riches (départ, récupération, sommeil, fatigue des jours d'avant)
- [ ] **5/10 · 2 j** Progression plus fine (vélo, même fractionné refait, tendance sur plusieurs semaines)
- [ ] **5/10 · 1 j** Phrases plus « coach »
- [ ] **4/10 · 1,5 j** 8 maquettes : carte d'un plan long, édition à la main de la structure
- [x] **4/10 · 0,5 j** Commencer à stocker le VO2max dans le temps. Fait le 8 déc. : la VO2max de la montre (Apple Santé) et des tests était déjà datée ; reste celle saisie dans le Profil (course, vélo), qui n'avait que la valeur actuelle. Chaque changement est maintenant gardé avec sa date (`vo2max_course`, `vo2max_velo` dans `health_metrics`). Pas encore affichée en courbe ni lue par le Coach
- [ ] **4/10 · 2 j** Autres sports (muscu, natation, Hyrox), cadence et relief en course
- [ ] **4/10 · 5 j** Plus tard : « la vraie création d'un coach avec un vrai plan » (à cadrer ensemble)

## 4. Accueil et widgets

- [x] **8/10 · 3 j** Refaire l'affichage des écrans d'accueil (la mise en page globale, pas seulement les widgets) : 8 maquettes. Décision du 4 déc. : maquettes faites, on garde l'affichage de base, rien ne change
- [ ] **8/10 · 4 j** Refaire les widgets avec précision pour qu'ils soient beaux et pertinents (chacun dit quelque chose d'utile au sportif). Widget par widget, tailles XS/S/M/L, 8 maquettes par refonte d'aspect
- [ ] **7/10 · 4 j** Donner de la profondeur aux widgets : chacun mène quelque part, soit un lien direct vers l'écran de ses données, soit une page de détail créée pour lui. Choisir l'option pour chaque widget ; 8 maquettes par page de détail neuve

## 5. Calendrier

- [x] **8/10 · 1 j** Repasser sur tout l'écran Calendrier pour repérer ce qui manque, les bugs et les corrections (parcours complet dans le simulateur, puis lister ici ce qu'on trouve). Première moitié faite le 8 déc. : formulaire Séance prévue (bug des boutons Annuler/OK de la durée corrigé), formulaire Compétition (onglet « Détails », bouton fixe en bas), légende « Que signifient les points ? » retirée, « Séance de muscu en direct » retirée du menu Ajouter, jour vide « Rien de prévu » (à venir) ou « Rien d'enregistré » (passé), prévues passées masquées. Menu Ajouter (7 entrées) : ouverture de Cycle, Activité faite, Importer et Note vérifiée le 8 déc. dans le simulateur, rien d'anormal à l'écran (« Poser un jour de repos » écrit direct en base : pas touché ; saisie et enregistrement non testés). Filtre par sport (décocher Course : la sortie du 6 déc. et la compétition du 13 déc. disparaissent, les compteurs tombent à 0), sélecteur mois/année (titre touché, année suivante, janv. 2027) et mois futur vide (« Rien de prévu », 3 compteurs à 0) vérifiés le 8 déc., ça marche. Ouverture d'une séance faite (course du 6 déc.) vérifiée le 8 déc. : carte avec trace et repères km, titre, crayon, 4 tuiles (distance, durée, allure, D+), courbe d'altitude ; détail : sur la carte, le repère « 5,7 km » est doublé d'une étiquette cachée derrière et « 3,8 km » touche le point de départ (cosmétique). Constat : le filtre par sport est gardé d'un lancement à l'autre (vu au simulateur), donc la ligne « Garder les filtres » plus bas est peut-être déjà faite. Nom périmé corrigé le 8 déc. : le Calendrier se relit au retour sur l'onglet (commit 9b288f77). Coché sur demande de Yanis ; tirer-pour-actualiser et VoiceOver restent à tester à la main sur l'iPhone. Fausse alerte levée : la compétition affichait « 5km de ramonville » avec 10 km parce que l'écran montrait un nom périmé (la base dit « 10km », modifiée le 9 nov.). À regarder : pourquoi un nom modifié peut rester périmé à l'écran jusqu'au rechargement de l'app
- [x] **6/10 · 1 j** Vérifier le thème clair (calendrier, pop-up d'import, compétition, dossard). **Fait le 8 déc. (simulateur en clair)** : Calendrier (grille, jour, menu Ajouter), formulaire Compétition (Épreuve, Parcours, Détails) et écran Importer : lisibles, contrastes corrects, rien d'illisible. Le thème de l'app se règle dans Paramètres › Apparence (choix gardé sur le téléphone ; remis sur Sombre après le test). **Validé par Yanis le 8 déc.** (le pop-up d'aperçu après choix d'un fichier n'a pas pu être piloté par Maestro, non revu) ; « dossard » : le look dossard a été retiré le 4 déc., il ne reste que le texte « Dossard n° 0001 » dans Paramètres et le widget Hyrox Dossard (à voir en clair)
- [x] **6/10 · 2 j** Ouvrir une activité importée (flux, carte, tours) et calculer son vrai TSS. **Écran vérifié le 8 déc.** sur l'import du 26 déc. 2023 (« Vélo de route », fichier .fit) : carte avec trace et repères km, tuiles et courbe d'altitude OK (la trace arrive quelques secondes après la carte). **Deux écarts trouvés** : (1) les **tours** de l'import (`lap_details`, bien enregistrés) ne s'affichent pas : `useSeance.ts` dit « cette séance ne vient pas de Strava : ses tours ne sont pas disponibles » ; (2) le **TSS d'un import** est la formule générique durée × effort ressenti (216 = 4,4 h × 0,49 × 100) au lieu de la puissance (NP 158 W) : les versions Strava de la même sortie donnent 198 et 178. Règle à reprendre (serveur, `_shared/charge.ts`) : TSS puissance = h × (NP/FTP)² × 100 avec un vrai capteur vélo, FTP profil sinon estimée, intensité ≤ 1,5 ; sinon TSS cardio = h × (FC moy/LTHR)² × 100 (LTHR profil, sinon 92 % FC max) ; sinon effort ressenti. **Fait le 8 déc.** (commits `84bf1982` et `2a594c83`, mergés en local, pas poussés) : (1) les tours d'un import se lisent dans la base (`chargerToursImportes`) et s'affichent dans la section Tours, vérifié au simulateur sur l'import du 26 déc. 2023 ; (2) la charge d'une nouvelle activité faite ou importée suit la règle du serveur (`chargeDepuisMesures` : puissance vélo avec la FTP du profil, sinon cardio avec le seuil ou 92 % de la FC max, sinon effort ressenti ; la charge tapée à la main passe avant) ; à la modification d'une activité existante, la charge d'origine est gardée. 10 tests ajoutés (1 297 au total). Pas vu à l'écran : le calcul d'un nouvel import (rien n'a été importé dans le vrai compte). L'import du 26 déc. 2023 garde son ancien 216 pts, non recalculé
- [x] **5/10 · 1 j** Compétition : course par étapes et segments du triathlon. Triathlon fait le 8 déc. (onglet Étapes, maquette 2, temps en h min s, total modifiable, colonne `stages`, mergé en local, pas poussé). Course par étapes sur plusieurs jours : abandonnée par Yanis (8 déc.), on la laisse
- [x] **5/10 · 0,5 j** Garder les filtres (bouton filtre en rond) en préférence : ils restent réglés à chaque lancement de l'app. Déjà fait le 7 déc. (commit `e80cd5a8`) : le filtre est une préférence du compte (`user_preferences.filtre_sports`, colonne présente en base), avec une copie sur le téléphone ; vérifié le 8 déc. (colonne en base, 6 tests, et le réglage a bien survécu à un relancement au simulateur)
- [x] **4/10 · 0,5 j** Où mettre l'accès aux écrans de cycles. Clos le 8 déc. : l'écran « liste des cycles » (`cycles.tsx`) n'avait aucune porte d'entrée et Yanis l'a jugé inutile, il est supprimé. Les cycles se créent par le « + » et se modifient en touchant leur tuile dans la fiche d'un jour
- [x] **4/10 · 0,5 j** Blessure « en cours » sans date de fin. Fait le 8 déc. (commit `039c1a8c`, mergé en local, pas poussé) : dans une blessure, choix « Période » ou « En cours » (« Depuis le » seulement) ; une blessure en cours dure jusqu'à aujourd'hui, la fin enregistrée est rafraîchie en base à chaque ouverture (le coach la voit ouverte) ; bouton « Terminer » dans la fenêtre de la note. Vu au simulateur : le formulaire ; pas enregistré dans ton vrai compte

## 6. Écran d'une sortie

- [x] **9/10 · 0,5 j** Écrans de séance : grille type × sport relevée (`docs/GRILLE_SEANCES.md`, 14 nov.)
- [x] **8/10 · 2,5 j** Séance prévue · Course, vélo, natation : validé par Yanis (14 nov.) : page 1 graphique fixe + détail qui défile, page 2 temps par zone + 9 tuiles fixes + notes, page 3 GPX (carte et profil)
- [ ] **8/10 · 2,5 j** Compétition · Course, vélo, natation : à refaire ; 8 maquettes
- [ ] **8/10 · 2,5 j** Séance réalisée · Triathlon et duathlon : afficher les étapes (nage, vélo, course) et les transitions ; 8 maquettes
- [x] **8/10 · 2,5 j** Compétition · Triathlon : étapes, transitions, objectifs par étape (rejoint « Compétition : course par étapes et segments du triathlon » du Calendrier) ; 8 maquettes
- [ ] **7/10 · 2,5 j** Séance réalisée · Muscu : exercices, séries, charges (le carnet de force existe, rien à l'écran) ; 8 maquettes
- [ ] **7/10 · 2,5 j** Séance prévue · Muscu : le programme (exercices, séries) ; peut fusionner avec la muscu réalisée ; 8 maquettes
- [ ] **7/10 · 2,5 j** Séance réalisée · Hyrox : les 16 segments (les données existent en base, l'app ne les lit pas) ; 8 maquettes
- [ ] **6/10 · 1,5 j** Séance réalisée · Natation : longueurs, allure au 100 m, pas seulement une version générique ; 8 maquettes
- [ ] **6/10 · 2 j** Séance prévue · Triathlon : structure par discipline ; 8 maquettes
- [ ] **5/10 · 1,5 j** Séance prévue · Hyrox : structure par segment ; 8 maquettes
- [ ] **5/10 · 2 j** Compétition · Hyrox : lien avec l'objectif et les 16 segments ; 8 maquettes
- [x] **7/10 · 0,2 j** Séance prévue : plus de boutons Modifier/Supprimer sur l'écran (décision de Yanis, 14 nov.) ; le crayon ouvre le formulaire, qui garde Supprimer
- [ ] **4/10 · 2 j** Pouvoir bouger la trace de la sortie

## 7. Bilan et zones

- [x] **8/10 · 1 j** Terminer la page Bilan en vue « Tous » : Résumé, Rythme, Records et Niveau (ex-Progrès) sont faits (14 nov.)
- [x] **8/10 · 2 j** Supprimer ou modifier l'onglet Progrès avec des valeurs factuelles plutôt que des formules inventées (14 nov. : courbe de niveau trimestre par trimestre, une courbe par sport ; note du trimestre = moyenne de 3 pourcentages : heures, charge, records posés pendant ces 3 mois, le meilleur trimestre = 100). Records = puissance du vélo (5 s à 2 h), allure de la course et de la natation (1 min à 2 h), plus longue sortie ; top 5 de chaque record, la 1re séance pèse 1 et la 5e 0,2. Le 45 min est remplacé par 40 min (non gardé en base). Reste à ajouter les records de muscu par exercice
- [ ] **6/10 · 3 j** Prévu vs réalisé : l'afficher dans le Bilan et dans la page de chaque activité (pas dans le calendrier, décision du 8 déc.) ; 8 maquettes pour chacun. Déjà prêt : colonnes `activite_liee_id` et `liee_aucune` sur `activity_planned` (migration du 8 déc., appliquée), calcul du lien dans `native/src/data/calendrier/lien-prevue-faite.ts` (même jour + même sport + durée la plus proche, le choix à la main passe avant). Reste : l'affichage, l'écran pour corriger le lien à la main, et décider si une prévue passée non faite compte dans le « prévu » du Bilan (elle disparaît déjà du calendrier)
- [ ] **5/10 · 1,5 j** Niveau : ajouter les records de musculation par exercice (1RM de chaque exercice du carnet, top 5 avec dates) dans la note du trimestre
- [x] **4/10 · 2 j** Condition (CTL) à la volée : `daily_metrics` est devenue une vue calculée à partir des séances (14 nov.), les fonctions du Coach, l'Accueil et la Santé la lisent sans changement
- [x] **3/10 · 0,3 j** Supprimer la table `daily_metrics_ancienne` et les fonctions `recalc_daily_metrics` et `trg_recalc_daily_metrics` (14 nov. : l'Accueil et la Santé vérifiés par Yanis)
- [ ] **4/10 · 1 j** Retirer le code de l'ancien Progrès dans `bilan.tsx` et ses composants (ProgresSport, NiveauGlobalSport, FormeSaison…), désactivé le 14 nov. mais encore là
- [ ] **7/10 · 0,5 j** Voir et valider l'écran Paramètres › Zones dans le simulateur
- [ ] **6/10 · 0,5 j** Essayer pour de vrai « Faire calculer mes zones par le coach »
- [ ] **6/10 · 1 j** Le Bilan doit lire les zones perso
- [ ] **6/10 · 0,5 j** Vérifier les zones perso quand la FTP ou la LTHR change
- [ ] **5/10 · 1 j** Brancher `estimerFtp` et `estimerFcMax` à un écran
- [ ] **4/10 · 0,3 j** Widget Progression de l'accueil : retirer son propre sélecteur de période
- [ ] **3/10 · 1,5 j** Plus tard : bouton « marquer comme compétition » (8 maquettes)
- [ ] **2/10 · 2 j** Plus tard : pente, ressenti Strava, courbe de température

## 8. Profil, Paramètres et Santé

- [x] **8/10 · 2 j** Remettre un moyen de modifier l'identité et la photo (prénom, poids…) : 8 maquettes
- [ ] **7/10 · 4 j** Faire la page Santé (pas encore faite) : à cadrer ensemble (sommeil, FC repos, HRV, blessures ?), puis 8 maquettes
- [ ] **7/10 · 2 j** Dans les Paramètres : finaliser la page Profil à la perfection
- [ ] **7/10 · 3 j** Finaliser à la perfection chaque page des Paramètres, comme le Profil : Physio, Zones, Mes sports, Connexions, et toutes les autres (repasser l'écran en entier pour n'en oublier aucune)
- [ ] **6/10 · 0,1 j** **(toi)** Dire ce que tu veux encore changer sur l'écran Profil
- [ ] **6/10 · 3 j** Refonte du système de notes du profil

## 9. Sources d'activités

- [ ] **10/10 · 1 j** **URGENT · Conformité Strava** (Politique API du 1er juin 2026, lue le 4 déc., voir `docs/installation/SOURCES_ACTIVITES.md`) : le texte interdit d'utiliser les données de l'API pour « faire tourner » une IA (5.3, y compris le contexte d'un modèle) ou de les envoyer à un fournisseur d'IA même avec accord (5.10), et limite le cache à 7 jours (6.2) ; le Coach lit des séances Strava et la base les garde sans limite. Pas d'exception pour les coachs dans le texte lu. À faire : (1) relire la politique soi-même ; (2) envoyer à Strava la question rédigée dans `docs/installation/MAIL_STRAVA_EXTENDED_ACCESS.md` (rien d'autre avant la réponse) ; (3) selon la réponse, soit sortir les séances Strava du Coach et limiter leur conservation, soit continuer. Aucun changement de code avant la réponse
- [ ] **7/10 · 0,5 j** Strava : passer `delete-account` de `/oauth/deauthorize` (retiré le 1er juin 2027) à `/oauth/revoke`, envoyer les jetons dans les en-têtes seulement, lire `id_str` pour les identifiants d'activités (64 bits possibles), et prévoir la nouvelle adresse de base de l'API (`https://api-v3.strava.com`, dès le 4 janv. 2027). À faire avant le 1er juin 2027 ; fonctions déployées : annoncer avant de les redéployer
- [ ] **6/10 · 0,2 j** Strava : abonnement Strava nécessaire sur le compte qui possède l'app (hors Extended Access) ; une app démarre à 1 athlète et passe à 10 d'elle-même, au-delà il faut une revue de Strava sans délai garanti : vérifier le nombre de testeurs connectés avant d'en inviter d'autres (source : blog tiers et page des limites de Strava, à confirmer sur developers.strava.com)
- [ ] **8/10 · 8 j** Brancher les API des montres et des apps de sport (Garmin, Polar, Coros, Suunto, Wahoo, Whoop, Apple Santé…) pour que Strava ne soit plus la seule source. À cadrer : lesquelles d'abord, ce que chaque API autorise (accès à débloquer, GPS, flux), et comment éviter les doublons quand une sortie arrive de deux sources. Garmin est « Bientôt disponible » depuis la décision du 13 oct. Les accès développeur peuvent prendre des semaines : à demander tôt **Recherche faite le 7 déc. pour les 64 sources : `docs/installation/ACCES_API.md`** (reste : choisir l'ordre avec Yanis, déposer les dossiers lents, relire la clause IA de chaque API avant de donner les données au Coach). **Fait le 7 déc. : Apple Santé étape 1** (sommeil, HRV, FC repos, poids, VO2max → `health_metrics`, écran Connexions refait) ; à tester sur TestFlight (build 7, HealthKit natif). Reste : Apple Santé étape 2 (séances/GPS, doublons avec Strava), Polar, Withings, Oura, Whoop, Health Connect (Android)
- [ ] **6/10 · 1,5 j** Synchro Strava : tâche serveur planifiée (pg_cron) pour ne plus garder l'écran ouvert

## 10. Qualité

- [x] **8/10 · 1,5 j** Premier lancement : écran « Deux pas » (maquette 1 choisie le 6 déc., 3e carte retirée le 7 déc.) codé ; reste à le voir dans le simulateur (compte vide, thèmes sombre et clair)
- [ ] **7/10 · 1,5 j** Mode hors ligne : vérifier ce que l'app affiche sans réseau et le gérer proprement. **Fait le 6 déc.** : démarrage sans réseau avec jeton expiré ne renvoie plus à la connexion (session du Trousseau gardée). **Reste** : passer écran par écran en mode avion dans le simulateur, bandeau « Pas de connexion » éventuel (8 maquettes)
- [ ] **7/10 · 2 j** Accessibilité : contrastes, texte agrandi, lecteur d'écran (VoiceOver), cibles ≥ 44 px
- [x] **6/10 · 0,5 j** Voir la muscu sur de vraies données (jamais vue à l'écran)
- [ ] **5/10 · 2 j** Notifications : rappel de séance, message du coach. À cadrer ; 8 maquettes pour les réglages

## 11. Android

- [ ] **5/10 · 2 j** Vérifier qu'il n'y a aucun problème d'affichage sur Android
- [ ] **5/10 · 1 j** Android : générer `android/`, clé Google Maps

## 12. Après la sortie

- [ ] **9/10 · 6 j** **En dernier** : créer l'écran et les fonctions de paiement d'abonnement (offres, achat, gestion et résiliation, accès selon l'offre). À cadrer le moment venu (achats intégrés Apple/Google ou autre, prix, ce qui reste gratuit) ; 8 maquettes
- [ ] **2/10 · 10 j** Plus tard : classement entre utilisateurs, durabilité, FC repos/HRV/VO2max par Apple Santé, chaussures de l'avatar
- [ ] **5/10 · 10 j** Site web à l'image de l'app, pour analyser les séances sur grand écran : version web de `native/` (test du 4 déc. : l'app se construit et s'affiche sur le web ; reste à durcir le stockage de session, vérifier cartes et courbes, penser la mise en page grand écran). `app/` reste gelé jusqu'à la bascule ; 8 maquettes
