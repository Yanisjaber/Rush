-- Whoop : l'état OAuth accepte « whoop ». (connexions_app et health_metrics l'acceptent déjà.)
-- Idempotent : peut être relancé sans effet.

alter table public.oauth_states drop constraint if exists oauth_states_provider_check;
alter table public.oauth_states
  add constraint oauth_states_provider_check check (provider in ('strava', 'polar', 'withings', 'whoop'));
