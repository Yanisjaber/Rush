# Intervals.icu

Ce qui est en place pour brancher un compte Intervals.icu sur Rush.

**État (7 déc. 2026) : la demande d'accès OAuth est envoyée, l'app est « EN ATTENTE ».** Tant qu'elle n'est pas approuvée, on ne peut pas tester la connexion : la tuile reste « Bientôt » (`branchable: false` dans `native/src/data/connexions/sources.ts`) et `CLIENT_ID_INTERVALS` est vide dans `native/src/data/acces/intervals-oauth.ts`.

## Ce que ça importe

- **Activités** (60 derniers jours) → `activities`, source `intervals`, sans doubler une sortie déjà vue par Strava, Apple Santé ou Polar (chevauchement ≥ 50 % de la plus courte durée). La charge est celle qu'Intervals.icu calcule (`icu_training_load`), sinon une estimation d'après la durée.
- **Bien-être** (90 derniers jours) → `health_metrics`, source `intervals` : poids, FC de repos, HRV, sommeil total, SpO₂, VO2max.
- **Activités venues de Strava : ignorées.** L'API d'Intervals.icu renvoie un objet vide pour elles ; Rush les lit déjà directement chez Strava.

## Pièces

| Pièce | Rôle |
|---|---|
| `supabase/functions/oauth-start` | donne un `state` à usage unique (provider `intervals`) |
| `supabase/functions/intervals-oauth-callback` | retour d'Intervals.icu : échange du code (valable 2 min), jeton rangé dans Vault, retour à l'app par `rush://intervals` |
| `supabase/functions/intervals-sync` | `sync` et `disconnect` (révoque chez Intervals.icu, retire la connexion, les séances et les mesures) |
| `supabase/functions/_shared/intervals.ts` | transformation des réponses (testée dans `native/tests/sante/intervals.test.ts`) |
| `supabase/migrations/2026-12-07_intervals.sql` | autorise `intervals` dans `connexions_app`, `oauth_states`, `health_metrics`, `activities` + index unique des séances |
| `native/src/components/ecrans/CarteIntervals.tsx` | la carte dans Réglages › Connexions › Intervals.icu |

## Pour activer, quand l'app est approuvée

1. Récupérer le client_id et le secret : `https://intervals.icu/settings/apps` › « Manage App ».
2. Mettre le client_id (public) dans `CLIENT_ID_INTERVALS` (`native/src/data/acces/intervals-oauth.ts`).
3. Poser les secrets, en terminal à part (jamais dans le chat) : `supabase secrets set INTERVALS_CLIENT_ID=<client_id> INTERVALS_CLIENT_SECRET=<secret> --project-ref gfavgstyyaaidkpadkxz`
4. Passer `branchable: true` pour `inter` dans `sources.ts` et dans le test `native/tests/reglages/sources.test.ts`, puis un nouveau build.

## Règles d'Intervals.icu (conditions « API Terms », effectives le 31 déc. 2026)

- Une application pour plusieurs personnes doit utiliser OAuth : **ne jamais demander leur clé API aux utilisateurs**.
- L'IA est autorisée, à condition de l'expliquer dans la politique de confidentialité (10.3 et 10.4) : **la politique de Rush doit citer le Coach IA et Intervals.icu**. La description de la demande le dit déjà.
- Politique de conservation publiée, droit d'accès et de suppression honorés, incident de sécurité signalé sous 24 h.
- Limites : OAuth = 100 requêtes par jour et par utilisateur par défaut, 10 par seconde par IP (429 → message « patiente »).
- Pas de jeton de renouvellement : si l'accès est refusé (401/403), l'app demande de reconnecter.

## Points à vérifier au premier vrai essai

- Les noms de champs (`start_date_local`, `icu_training_load`, `restingHR`, `sleepSecs`…) viennent du forum et d'un résumé de la spec, pas de la spec complète.
- La durée de vie du jeton (non documentée) et le sens exact des 401/403.
- Si Cloudflare bloque : le `User-Agent` est déjà un identifiant de type navigateur.
