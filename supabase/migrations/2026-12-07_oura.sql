-- Oura : la connexion, l'état OAuth et les mesures de santé acceptent la valeur « oura ».
-- Idempotent : peut être relancé sans effet.

alter table public.connexions_app drop constraint if exists connexions_app_app_check;
alter table public.connexions_app
  add constraint connexions_app_app_check check (app in ('strava', 'whoop', 'garmin', 'polar', 'withings', 'oura'));

alter table public.oauth_states drop constraint if exists oauth_states_provider_check;
alter table public.oauth_states
  add constraint oauth_states_provider_check check (provider in ('strava', 'polar', 'withings', 'whoop', 'oura'));

alter table public.health_metrics drop constraint if exists health_metrics_source_valeur;
alter table public.health_metrics
  add constraint health_metrics_source_valeur check (source in ('manual', 'garmin', 'apple_sante', 'whoop', 'strava', 'withings', 'oura'));
