# Whoop

Ce qui est en place pour brancher un compte Whoop sur Rush.

## Ce que ça importe (30 derniers jours)

- **Nuits** (hors siestes, seulement les nuits notées) : durée totale, profond, léger, REM, éveil, coucher, lever, fréquence respiratoire → `health_metrics`, source `whoop`.
- **Récupération** : HRV (RMSSD, en ms), FC de repos, SpO₂, rattachées à la nuit liée.
- Séances, cycles (strain) et mesures corporelles : pas encore.
- À date égale, une nuit Apple Santé ou Withings passe avant celle de Whoop (jamais deux sources mélangées dans une même nuit).

## Pièces

| Pièce | Rôle |
|---|---|
| `supabase/functions/oauth-start` | donne un `state` à usage unique (provider `whoop`) |
| `supabase/functions/whoop-oauth-callback` | retour de Whoop : échange du code, jetons rangés dans Vault, retour à l'app par `rush://whoop` |
| `supabase/functions/whoop-sync` | `sync` (renouvelle le jeton, lit Whoop, écrit `health_metrics`) et `disconnect` (révoque l'accès chez Whoop, retire la connexion et les données Whoop) |
| `supabase/functions/_shared/whoop.ts` | transformation des réponses (testée dans `native/tests/sante/whoop.test.ts`) |
| `supabase/migrations/2026-12-07_whoop.sql` | autorise `whoop` dans `oauth_states` |
| `native/src/components/ecrans/CarteWhoop.tsx` | la carte dans Réglages › Connexions › Whoop |

## Réglages

- Tableau de bord `developer.whoop.com` : Redirect URL = `https://gfavgstyyaaidkpadkxz.supabase.co/functions/v1/whoop-oauth-callback` (copier-coller, sans espace ; voir l'adresse exacte dans `whoop-oauth.ts`), scopes `offline`, `read:recovery`, `read:sleep`, politique de confidentialité = `https://yanisjaber.github.io/Rush/confidentialite.html`.
- Secrets Supabase : `WHOOP_CLIENT_ID` et `WHOOP_CLIENT_SECRET` (posés par Yanis seul, jamais dans le chat ni dans un fichier).
- Le `client_id` est aussi dans `native/src/data/acces/whoop-oauth.ts` (il n'est pas secret).

## Règles de Whoop à garder en tête (conditions du 6 oct. 2026)

- Palier **Sandbox : 10 membres**. Pour monter (Build : 100), il faut avoir testé avec un membre, renseigner nom, e-mail de contact et URL de confidentialité, et demander dans le tableau de bord.
- Interdit d'utiliser les données Whoop pour **entraîner ou améliorer** un modèle d'IA (4.2). Le Coach ne fait que lire pour répondre : décision de Yanis (7 déc.) de l'assumer. Si Whoop conteste, la parade est de retirer la source `whoop` de `rpc_coach_resume`.
- Pas de copie permanente au-delà de ce que permet l'API, données chiffrées, accord explicite de l'utilisateur : la politique de confidentialité doit citer Whoop avant la demande de palier.
- Limites : 100 requêtes par minute, 10 000 par jour (429 → message « patiente »).

## Points à vérifier au premier vrai essai

- Où mettre le secret sur l'endpoint de jeton : le code l'envoie dans le corps, puis en Basic si Whoop répond 401.
- Le jeton de renouvellement change à chaque renouvellement et l'ancien meurt tout de suite : la fonction range les deux nouveaux jetons à chaque fois.
- Forme exacte des nuits (`stage_summary`, `timezone_offset`) : écrite d'après la doc.

## Suite possible

Séances (strain, FC, zones), webhooks pour synchroniser sans bouton, mesures corporelles.
