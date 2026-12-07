-- Séances venues d'Apple Santé : la source « apple_sante » devient valide dans `activities`.
-- Une séance Apple porte client_id = « apple-<identifiant de l'entraînement> » : l'index unique ci-dessous empêche de la doubler si l'import est relancé ou fait de deux appareils.
-- Idempotent : peut être relancé sans effet.

alter table public.activities drop constraint if exists activities_source_check;
alter table public.activities
  add constraint activities_source_check
  check (source is null or source = any (array['strava', 'manual', 'apple_sante']));

create unique index if not exists activities_apple_client_id_key
  on public.activities (user_id, client_id)
  where source = 'apple_sante';
