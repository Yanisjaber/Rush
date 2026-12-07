#!/bin/bash
# Test LOCAL (Postgres jetable, jamais la vraie base) : la colonne user_preferences.filtre_sports (migration 2026-12-07_user_preferences_filtre_sports.sql).
# Usage : bash supabase/tests/sql/filtre_sports.sh      (prérequis : brew install postgresql@17)
set -e
cd "$(dirname "$0")/../../.."
H=${LOCAL_PG:-supabase/tests/sql/local_pg.sh}
bash $H start >/dev/null 2>&1 || true
bash $H reset
bash $H psql -d rush -q -v ON_ERROR_STOP=1 <<'SQL'
insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000000a','a@t'), ('00000000-0000-4000-8000-00000000000b','b@t');
-- La table existante, comme en vraie base (une ligne par compte, RLS « chacun sa ligne »)
create table public.user_preferences (user_id uuid primary key references auth.users(id) on delete cascade, sports jsonb, updated_at timestamptz default now());
alter table public.user_preferences enable row level security;
create policy up_select on public.user_preferences for select using (auth.uid() = user_id);
create policy up_insert on public.user_preferences for insert with check (auth.uid() = user_id);
create policy up_update on public.user_preferences for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on public.user_preferences from anon;
create function public.echoue(cmd text) returns boolean language plpgsql as $$
begin execute cmd; return false; exception when others then return true; end $$;
grant execute on function public.echoue(text) to anon, authenticated, service_role;
SQL
bash $H psql -d rush -q -v ON_ERROR_STOP=1 -f supabase/migrations/2026-12-07_user_preferences_filtre_sports.sql
bash $H psql -d rush -q -v ON_ERROR_STOP=1 -f supabase/migrations/2026-12-07_user_preferences_filtre_sports.sql   # relançable
bash $H psql -d rush -v ON_ERROR_STOP=1 <<'SQL'
\pset tuples_only on
set role service_role;
insert into public.user_preferences (user_id, filtre_sports) values ('00000000-0000-4000-8000-00000000000b', '["velo"]');
reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-4000-8000-00000000000a';
select controle, ok from (
          select 1 as n, 'A enregistre un filtre valide' as controle, not public.echoue($q$insert into public.user_preferences (user_id, filtre_sports) values (auth.uid(), '["course","velo"]')$q$) as ok
union all select 2, 'A enregistre « Tous » (tableau vide)', not public.echoue($q$update public.user_preferences set filtre_sports = '[]'$q$)
union all select 3, 'A ne voit pas la ligne de B', (select count(*) from public.user_preferences where user_id <> auth.uid()) = 0
union all select 4, 'A ne peut pas écrire la ligne de B', public.echoue('insert into public.user_preferences (user_id, filtre_sports) values (''00000000-0000-4000-8000-00000000000b'', ''["course"]'')')
union all select 5, 'A ne modifie pas la ligne de B (0 ligne touchée)', not public.echoue($q$do $d$ begin update public.user_preferences set filtre_sports = '["muscu"]' where user_id = '00000000-0000-4000-8000-00000000000b'; if found then raise exception 'touchée'; end if; end $d$$q$)
union all select 6, 'une valeur qui n''est pas un tableau est refusée', public.echoue($q$update public.user_preferences set filtre_sports = '"course"'$q$)
union all select 7, 'plus de 20 entrées refusé', public.echoue($q$update public.user_preferences set filtre_sports = '["a","b","c","d","e","f","g","h","i","j","k","l","m","n","o","p","q","r","s","t","u"]'$q$)
union all select 8, 'au-delà de 1 Ko refusé', public.echoue($q$update public.user_preferences set filtre_sports = to_jsonb(array_fill(repeat('x', 100), array[15]))$q$)
) t order by n;
reset role;
set role anon;
select 'anon n''a aucun accès' as controle, public.echoue('select 1 from public.user_preferences') as ok;
reset role;
SQL
