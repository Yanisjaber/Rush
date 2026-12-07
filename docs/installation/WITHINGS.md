# Withings

Ce qui est en place pour brancher un compte Withings (balance, montre) sur Rush.

## Ce que ça importe

- **Mesures** (90 derniers jours) : poids, masse grasse, masse musculaire → `health_metrics`, source `withings`.
- **Sommeil** (30 derniers jours) : durée totale, profond, léger, REM, éveil, heures de coucher et de lever → même table. Les nuits Apple Santé passent avant celles de Withings à date égale.
- Pas de séances pour l'instant (les montres Withings ne sont pas lues côté séances).

## Pièces

| Pièce | Rôle |
|---|---|
| `supabase/functions/oauth-start` | donne un `state` à usage unique (provider `withings`) |
| `supabase/functions/withings-oauth-callback` | retour de Withings : échange signé du code (nonce + HMAC), jetons rangés dans Vault, retour à l'app par `rush://withings` |
| `supabase/functions/withings-sync` | `sync` (renouvelle le jeton si besoin, lit Withings, écrit `health_metrics`) et `disconnect` (retire la connexion et les mesures Withings) |
| `supabase/functions/_shared/withings.ts` | signature + transformation des réponses (testée dans `native/tests/sante/withings.test.ts`) |
| `supabase/migrations/2026-12-07_withings.sql` | autorise `withings` dans `connexions_app`, `oauth_states`, `health_metrics` |
| `native/src/components/ecrans/CarteWithings.tsx` | la carte dans Réglages › Connexions › Withings |

## Réglages

- Tableau de bord Withings : adresse de retour = `https://gfavgstyyaaidkpadkxz.supabase.co/functions/v1/withings-oauth-callback`.
- Secrets Supabase : `WITHINGS_CLIENT_ID` (public) et `WITHINGS_CLIENT_SECRET` (posé par Yanis seul, jamais dans le chat ni dans un fichier).
- Le `client_id` est aussi écrit dans `native/src/data/acces/withings-oauth.ts` (il n'est pas secret).

## Points à vérifier au premier vrai essai

Écrit d'après la doc officielle (`openapi.yaml`), jamais encore testé avec un vrai compte :

- Le nom exact du fuseau (`timezone`) et la forme de `series` dans Sleep v2 - Getsummary.
- Le renouvellement du jeton avec `client_secret` (la variante signée existe aussi si Withings la réclame).
- Le jeton de renouvellement change à chaque renouvellement : la fonction range les deux nouveaux jetons à chaque fois.
- Limite d'appels : pas plus d'une synchro toutes les 10 minutes par utilisateur ; le code 601 renvoie « rate_limited ».

## Suite possible

Séances (Getworkouts), activité du jour, notifications (webhook) pour synchroniser sans bouton.
