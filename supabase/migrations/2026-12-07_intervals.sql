-- Intervals.icu : la connexion, l'état OAuth, les séances importées et les mesures de santé acceptent la valeur « intervals ».
-- Une séance Intervals porte client_id = « intervals-<identifiant de l'activité> » : l'index unique empêche de la doubler si la synchro est relancée.
-- Idempotent : peut être relancé sans effet.

alter table public.connexions_app drop constraint if exists connexions_app_app_check;
alter table public.connexions_app
  add constraint connexions_app_app_check check (app in ('strava', 'whoop', 'garmin', 'polar', 'withings', 'oura', 'intervals'));

alter table public.oauth_states drop constraint if exists oauth_states_provider_check;
alter table public.oauth_states
  add constraint oauth_states_provider_check check (provider in ('strava', 'polar', 'withings', 'whoop', 'oura', 'intervals'));

alter table public.health_metrics drop constraint if exists health_metrics_source_valeur;
alter table public.health_metrics
  add constraint health_metrics_source_valeur check (source in ('manual', 'garmin', 'apple_sante', 'whoop', 'strava', 'withings', 'oura', 'intervals'));

alter table public.activities drop constraint if exists activities_source_check;
alter table public.activities
  add constraint activities_source_check
  check (source is null or source = any (array['strava', 'manual', 'apple_sante', 'polar', 'intervals']));

create unique index if not exists activities_intervals_client_id_key
  on public.activities (user_id, client_id)
  where source = 'intervals';
