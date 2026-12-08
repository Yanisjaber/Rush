-- La sensation d'une activité faite (8 déc. 2026) : 1 = très mal, 5 = très bien. Facultative ; distincte de l'effort ressenti (rpe, 1 à 10).
-- Idempotente. RLS inchangée (auth.uid() = user_id) : on n'ajoute qu'une colonne, aucun accès anon.
alter table public.activities add column if not exists sensation smallint;

do $$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.activities'::regclass and conname = 'activities_sensation_check') then
    alter table public.activities add constraint activities_sensation_check check (sensation is null or sensation between 1 and 5);
  end if;
end $$;
