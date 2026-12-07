# Polar (AccessLink)

Connexion de Polar Flow à Rush : séances des 30 derniers jours, sans doublon avec Strava, Apple Santé ou la saisie.

## Ce qui est en place (7 déc. 2026)

- **Client AccessLink** créé sur `admin.polaraccesslink.com` (organisation « Rush »). Adresse de retour : `https://gfavgstyyaaidkpadkxz.supabase.co/functions/v1/polar-oauth-callback`. Types de données cochés : exercice, activité quotidienne, information physique.
- **Fonctions** : `oauth-start` (provider `polar`), `polar-oauth-callback` (déployée avec `--no-verify-jwt`), `polar-sync` (`{action:"sync"}` ou `{action:"disconnect"}`).
- **Base** : migration `supabase/migrations/2026-12-07_polar.sql` (valeur `polar` acceptée pour `connexions_app.app`, `oauth_states.provider`, `activities.source`).
- **Jeton** : chiffré dans Supabase Vault (`rpc_connection_secrets`), jamais renvoyé à l'app.
- **App** : carte Polar dans la feuille de la source (`native/src/components/ecrans/CartePolar.tsx`), retour par le lien profond `rush://polar`.

## Secrets (jamais dans le code ni dans le chat)

- `POLAR_CLIENT_ID` : posé (identifiant public).
- `POLAR_CLIENT_SECRET` : **à poser par Yanis**, dans un terminal à part : `supabase secrets set POLAR_CLIENT_SECRET=… --project-ref gfavgstyyaaidkpadkxz`. Tant qu'il manque, la connexion Polar échoue avec `token_exchange_401`.

## Règles de Polar à respecter

- Pas de revente ni de transfert à des tiers sans accord de l'utilisateur (art. 2.2 et 3.1.1) ; citer Polar comme source (art. 3.1.5).
- À la fin de la relation : révoquer le jeton et supprimer les données (art. 3.3) → « Déconnecter » révoque chez Polar **et** supprime les séances venues de Polar.
- Aucune clause sur l'IA trouvée dans le contrat (relu le 7 déc.) : à re-vérifier avant de donner ces séances au Coach.
- Limites : 500 + 20 × utilisateurs requêtes par 15 min. Un jeton ne se renouvelle pas (pas de refresh) ; si Polar le révoque, `polar-sync` répond 409 et l'app demande de reconnecter.

## Pas encore fait

- Sommeil (`/v3/users/sleep`) et Nightly Recharge → `health_metrics` (il faudra autoriser `polar` comme source).
- Webhook `EXERCISE` pour synchroniser tout seul (un seul webhook par client ; signature HMAC SHA-256).
- Parcours GPS (`route=true`) et courbes.
- Logo Polar dans la grille (Simple Icons ne l'a pas : à prendre dans leur kit presse).
