-- Le filtre par sport de l'app mobile devient une préférence du compte (7 déc. 2026) : avant, il n'existait que sur le téléphone.
-- `filtre_sports` : tableau JSON des sports cochés dans le menu du haut. [] = « Tous les sports » ; null = jamais réglé (l'app part des sports choisis du compte).
-- Idempotente. RLS inchangée : chaque utilisateur ne voit et ne modifie que sa propre ligne (auth.uid() = user_id), aucun accès anon.
alter table public.user_preferences add column if not exists filtre_sports jsonb;

do $$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.user_preferences'::regclass and conname = 'user_preferences_filtre_sports_valeur') then
    alter table public.user_preferences add constraint user_preferences_filtre_sports_valeur
      check (filtre_sports is null or (jsonb_typeof(filtre_sports) = 'array' and jsonb_array_length(filtre_sports) <= 20 and pg_column_size(filtre_sports) < 1024));
  end if;
end $$;

comment on column public.user_preferences.filtre_sports is 'Filtre par sport de l''APP MOBILE (JSON : clés des sports cochés). [] = Tous ; null = jamais réglé.';
