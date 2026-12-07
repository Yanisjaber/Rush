# Dossiers de demande d'accès API : Wahoo, COROS, Komoot

Textes prêts à copier (en anglais : ces entreprises travaillent en anglais). Ce que je ne connais pas est entre crochets : **[À REMPLIR]**. Le dépôt est public : l'e-mail de contact et les chiffres se mettent dans le formulaire, pas ici.

Rédigé le 7 déc. 2026 d'après `ACCES_API.md` et `SOURCES_ACTIVITES.md`. Rien n'est testé : relire chaque page officielle avant d'envoyer, ces conditions changent souvent.

## Avant d'envoyer quoi que ce soit

1. **Mettre à jour la politique de confidentialité.** La page en ligne (`https://yanisjaber.github.io/Rush/confidentialite.html`) ne parle pas encore d'Apple Santé, Polar, Withings, Whoop, Intervals.icu, ni de Wahoo, COROS, Komoot. Les trois partenaires la lisent. Elle doit aussi expliquer le Coach IA. Le texte source est `docs/POLITIQUE_CONFIDENTIALITE.md`, la page est dans `app/public/confidentialite.html` (`app/` est gelé : accord de Yanis, puis `yallah` pour la mettre en ligne).
2. **Savoir répondre à « qui êtes-vous ? »** : Rush est un projet personnel, sans entreprise ni association. Plusieurs programmes (COROS, Suunto, Garmin) visent des entreprises. Il faut être honnête, c'est ce qui passe le mieux.
3. **Avoir une app visible** : au minimum un build TestFlight et quelques captures d'écran. Ne rien annoncer qui ne marche pas encore.

## Fiche commune (à garder sous la main)

- **Nom** : Rush
- **Ce que c'est** : app mobile (iPhone d'abord, Android prévu) d'entraînement et de récupération pour les sports d'endurance et de force : course, vélo, natation, triathlon, musculation, Hyrox.
- **Ce qu'elle fait** : importe les séances de l'athlète, calcule sa charge d'entraînement (TSS / TRIMP), suit son sommeil et sa récupération, et propose un coach IA optionnel qui lit un résumé de ces données pour répondre à ses questions.
- **Qui** : projet personnel de Yanis, étudiant. **[À REMPLIR : nom complet, pays, e-mail de contact]**
- **Site** : `https://yanisjaber.github.io/Rush/`
- **Politique de confidentialité** : `https://yanisjaber.github.io/Rush/confidentialite.html`
- **Stade** : **[À REMPLIR : bêta TestFlight, nombre de testeurs]**
- **Technique** : OAuth 2.0 côté serveur ; les jetons sont chiffrés (Supabase Vault) et jamais renvoyés à l'app ; le secret du client n'est jamais dans l'app. Données stockées chez Supabase (Postgres, accès réservé à l'utilisateur).
- **Adresse de retour OAuth** : `https://gfavgstyyaaidkpadkxz.supabase.co/functions/v1/<partenaire>-oauth-callback` (une fonction par partenaire, à créer).

---

## 1. Wahoo (`developers.wahooligan.com`)

**Voie** : on enregistre une app dans le portail développeur, Wahoo l'examine (**5 à 7 jours**, même pour le bac à sable). Le bac à sable et la production sont **deux applications séparées** : une app bac à sable ne peut jamais être convertie en production, il faut déposer une seconde demande avec l'option « Production ».

**État (7 déc. 2026)** : la demande **bac à sable** est envoyée (formulaire du portail : app confidentielle, portées `user_read` + `workouts_read` + `offline_data`, webhook désactivé, aucune case de désautorisation cochée). Réponse attendue sous 5 à 7 jours.

**Étapes**
1. ✅ Créer l'app « Rush » en bac à sable sur `developers.wahooligan.com`.
2. Attendre l'approbation, récupérer le client_id et le secret (portail › Cloud Applications).
3. Tester en bac à sable avec **ton** compte Wahoo (il faut des séances Wahoo).
4. Quand ça marche et qu'il y a des testeurs : déposer une **nouvelle demande, option « Production »**, avec le texte ci-dessous. Contact : `wahooapi@wahoofitness.com`.

**Accord API** : lire `https://au.wahoofitness.com/wahoo-api-agreement` (il dit l'accès gratuit pour l'instant), surtout l'IA, le stockage et la suppression des données.

**Mail pour la demande de production (à adapter)**

> Subject: Rush — production access request (Wahoo Cloud API)
>
> Hello,
>
> I'm building Rush, a training and recovery app for endurance and strength athletes (running, cycling, swimming, triathlon, strength, Hyrox). It imports an athlete's workouts, computes training load, and tracks recovery; an optional AI coach reads a summary of that data to answer the athlete's questions (explained in our privacy policy).
>
> I tested the integration in the sandbox and am submitting a separate Production application for the Wahoo Cloud API, read-only: workouts for athletes who connect their Wahoo account. Athletes authorise Rush through OAuth 2.0; tokens are stored encrypted server-side and the client secret never leaves the server. Disconnecting removes the athlete's Wahoo data from Rush.
>
> App: https://yanisjaber.github.io/Rush/
> Privacy policy: https://yanisjaber.github.io/Rush/confidentialite.html
> Current stage: [À REMPLIR : TestFlight beta, N testers]
>
> Rush is a personal project (no company). I'm happy to answer any questions or provide screenshots.
>
> Thank you,
> [À REMPLIR : nom]

**À savoir** : les marques (« Wahoo ») ont sans doute des règles d'affichage : les lire avant de mettre un logo.

---

## 2. COROS (`api@coros.com`)

**Voie** : formulaire « Submit an API Application » (`https://support.coros.com/hc/en-us/articles/17085887816340-Submit-an-API-Application`) et mail à `api@coros.com`.

**Réalisme** : le programme vise les **plateformes établies, avec une base d'utilisateurs démontrée**. Une app personnelle en bêta a peu de chances d'être acceptée maintenant. À envoyer quand même, mais sans s'y attendre : c'est gratuit.

**Voie plus légère à regarder** : COROS propose un serveur MCP avec OAuth 2.0 (activités, tours, notes). À lire sur la page ci-dessus avant de décider, je ne sais pas s'il est ouvert à une app tierce.

**Texte pour le formulaire (à adapter)**

> Rush is a training and recovery app for endurance and strength athletes. Athletes who train with COROS watches would connect their COROS account so that Rush can import their workouts (running, cycling, swimming, strength) with heart rate, and compute training load and recovery.
>
> What we need: read-only access to workouts (activity summaries and, if possible, GPX/FIT files) through OAuth 2.0; webhooks to avoid polling if available.
> What we do with it: show the athlete their sessions, charge and recovery; an optional AI coach reads a summary of this data to answer the athlete's questions (explained in our privacy policy). We never sell or share the data. Disconnecting removes the athlete's COROS data from Rush.
> Security: tokens encrypted server-side, client secret never in the app, access limited to the athlete's own account.
>
> Stage: [À REMPLIR : TestFlight beta, N testers]. Rush is a personal project (no company).
> App: https://yanisjaber.github.io/Rush/ — Privacy policy: https://yanisjaber.github.io/Rush/confidentialite.html

**En attendant** : un utilisateur COROS peut déjà synchroniser sa montre vers **Strava** ou **Apple Santé**, que Rush lit. La tuile COROS peut dire « via Strava / Apple Santé » en attendant.

---

## 3. Komoot

**Voie** : partenariat B2B (`komoot.de/b2b/connect` d'après un site tiers). La doc OAuth2 existe (`https://static.komoot.de/doc/auth/oauth2.html`) mais ne dit pas comment candidater. Un développeur raconte n'avoir pas eu de réponse après un premier échange.

**Réalisme** : c'est le plus incertain. À tenter par un message court, sans rien attendre.

**Mail (à adapter, à envoyer à l'adresse de contact B2B trouvée sur la page Komoot)**

> Subject: Partnership request — Komoot Connect for a training app (Rush)
>
> Hello,
>
> I'm building Rush, a training and recovery app for endurance athletes (running, cycling, hiking). I'd like to let athletes connect their Komoot account so Rush can import their completed tours (distance, elevation, duration, route) and show them next to their other workouts and training load. [À REMPLIR : si on veut aussi envoyer des parcours vers Komoot, le dire ici]
>
> Could you tell me how to apply for API access, and what you require (company, user numbers, privacy policy)? Rush is a personal project at an early stage: [À REMPLIR : TestFlight beta, N testers].
>
> App: https://yanisjaber.github.io/Rush/ — Privacy policy: https://yanisjaber.github.io/Rush/confidentialite.html
>
> Thank you,
> [À REMPLIR : nom]

**En attendant** : une sortie Komoot arrive déjà chez Rush via **Strava** si l'utilisateur a relié Komoot à Strava.

---

## Suivi

| Partenaire | Envoyé le | Réponse | Notes |
|---|---|---|---|
| Wahoo (bac à sable) | 7 déc. 2026 | attendue sous 5 à 7 jours | formulaire envoyé depuis le portail |
| Wahoo (production) | | | demande séparée, après les tests |
| COROS | 7 déc. 2026 | file revue chaque mois, ils contactent si retenu | formulaire Feishu envoyé ; exigent une page de connexion et une page de support sur le site ; prévenir 1 semaine avant la mise en ligne |
| Komoot | | | |

Une fois un accès accordé : créer `<partenaire>-oauth-callback` et `<partenaire>-sync` sur le modèle de `whoop-*` (OAuth avec jeton de renouvellement) ou de `intervals-*` (sans renouvellement), puis la carte dans Connexions.
