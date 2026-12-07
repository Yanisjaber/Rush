# Documentation Rush

Tous les `.md` du projet sont ici, rangés par thème. Exceptions : `CLAUDE.md` (racine, lu par Claude Code), `supabase/email-templates/README.md` (avec les modèles d'e-mails) et `archive-v1/LISEZMOI.md` (archive).

## À faire
- `A_FAIRE.md` : la liste unique de ce qui reste à faire (cases à cocher, tenue par Yanis et Claude).

## Formules
- `FORMULES.md` : toutes les formules de calcul (TSS, CTL/ATL/TSB, FTP glissante, niveau global à vélo en 4 piliers : puissance, endurance, répétabilité, charge).

## `db/` — base de données
- `MODELE_DONNEES.md` : tables, colonnes, RLS (la référence du schéma).
- `LISEZMOI_MIGRATIONS.md` : comment fonctionne le journal `supabase/migrations/` et ses limites.
- `JETONS_VAULT.md` : jetons OAuth chiffrés dans Supabase Vault.

## `ia/` — IA de Rush
- `CADRAGE_IA.md` : décisions sur le chatbot, les cartes de séances, la validation, le modèle et le prix, les erreurs, l'ordre de construction.

## `installation/` — guides pas à pas
- `SETUP_SUPABASE.md` : réglages du projet Supabase (clés, auth, migrations, secrets).
- `DEPLOY_EDGE_FUNCTION.md` : connexion Strava (`oauth-start` et `strava-oauth-callback`).
- `SETUP_STRAVA_WEBHOOK.md` : recevoir les activités Strava en temps réel.
- `SOURCES_ACTIVITES.md` : dossier sur les autres sources (Apple Santé, Polar, Garmin, Coros, Suunto, Wahoo) : accès, délais, doublons.
- `ACCES_API.md` : accès API des 64 sources de l'écran Connexions (ouvert tout de suite, sur demande, pas d'API), ordre proposé.
- `MAIL_STRAVA_EXTENDED_ACCESS.md` : brouillon (non envoyé) de la demande d'Extended Access à Strava.

## `ia/` — le coach IA
- [ia/ANALYSE_SORTIE.md](ia/ANALYSE_SORTIE.md) : la page 4 de la sortie, le retour du coach écrit par l'IA
- `FONDEMENTS_PLAN_COURSE.md` : chaque paramètre du moteur de plan de course face à la recherche.
- `CADRAGE_IA.md`, `PLAN_COACH_COMPLET.md`, `REPLANIFICATION.md` : cadrage et plans du coach.

## `native/` — app mobile
- `IDENTITE.md` : charte visuelle de l'app native.
- `PROGRESSION_VELO.md` : comment l'onglet Progrès décide pour le vélo (calcul, tests sur de vraies sorties, limites).
- `PROGRESSION_COURSE.md` : la même chose pour la course (dénivelé, tapis, ce que les vraies courses ont montré).
- `PROGRESSION_NIVEAU.md` : le score de niveau année après année (100 = meilleur niveau), les records, et le bouton « Comment c'est calculé ».
- `EVALUATION_PROFIL.md` : la page Profil en planche anatomique, les 8 domaines, la note sur 100 (meilleur mondial), d'où vient chaque valeur et les références.
- `DONNEES_ECARTEES.md` : les puces « Compte dans mes calculs » d'une activité (puissance, cardio, cadence, distance, dénivelé, charge) et ce que chaque donnée écartée retire des calculs.
- `SYNCHRO.md` : l'écran de synchro des courbes de puissance (calcul par lots, temps de calcul et pauses de l'app source séparés).
