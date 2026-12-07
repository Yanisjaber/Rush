# Tableau de bord admin (lecture seule)

- **Page** : `admin/` (HTML + CSS + JS purs, aucune dépendance). En local : `cd admin && python3 -m http.server 5180`, puis http://localhost:5180.
- **Données** : Edge Function `admin-stats` (`supabase functions deploy admin-stats`). Elle ne répond qu'aux comptes listés dans le secret `ADMIN_USER_IDS` (identifiants séparés par des virgules), masque les e-mails, ne renvoie jamais de jeton.
- **Session** : gardée en mémoire seulement (rien dans le navigateur). CSP stricte dans `admin/index.html`.
- **Maquette choisie** : variante 1 « Barre latérale » (Artifact privé « Rush Admin : 8 maquettes »).

## Déjà affiché
Comptes (total, actifs 7 j, non confirmés), séances importées, connexions par service (Strava, Polar, Withings), Coach (messages, dépense du mois), liste des comptes, références e-mail.

## À brancher ensuite
- Crashs : Sentry (dépendance à valider, compte à créer).
- Appels et erreurs par fonction serveur : logs Supabase (API de gestion).
- E-mails Brevo (remis, rebonds) et Apple : liens vers leurs tableaux de bord.
- Hébergement de la page (pour l'instant locale seulement).
