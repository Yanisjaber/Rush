-- Wahoo : la connexion, l'état OAuth et les séances importées acceptent la valeur « wahoo ».
-- Une séance Wahoo porte client_id = « wahoo-<identifiant de la séance> » : l'index unique empêche de la doubler si la synchro est relancée.
-- Idempotent : peut être relancé sans effet.

alter table public.connexions_app drop constraint if exists connexions_app_app_check;
alter table public.connexions_app
  add constraint connexions_app_app_check check (app in ('strava', 'whoop', 'garmin', 'polar', 'withings', 'oura', 'intervals', 'wahoo'));

alter table public.oauth_states drop constraint if exists oauth_states_provider_check;
alter table public.oauth_states
  add constraint oauth_states_provider_check check (provider in ('strava', 'polar', 'withings', 'whoop', 'oura', 'intervals', 'wahoo'));

alter table public.activities drop constraint if exists activities_source_check;
alter table public.activities
  add constraint activities_source_check
  check (source is null or source = any (array['strava', 'manual', 'apple_sante', 'polar', 'intervals', 'wahoo']));

create unique index if not exists activities_wahoo_client_id_key
  on public.activities (user_id, client_id)
  where source = 'wahoo';
