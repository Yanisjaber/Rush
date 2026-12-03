#!/bin/bash
# Test LOCAL (Postgres jetable) de la migration 2026-12-04_strength_sets_repos.sql : colonne rest_s, bornes 0-3600, idempotence.
set -e
cd "$(dirname "$0")/../../.."
H=supabase/tests/sql/local_pg.sh
bash $H start >/dev/null 2>&1 || true
bash $H reset
bash $H psql -d rush -q -v ON_ERROR_STOP=1 <<'SQL'
insert into auth.users (id, email) values ('00000000-0000-4000-8000-000000000001','a@test');
create table public.activities (id uuid primary key default gen_random_uuid());
create table public.strength_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_id uuid not null references public.activities(id) on delete cascade,
  date date not null, exercise_key text not null, exercise_name text not null, muscle_group text not null,
  position smallint not null default 0, set_no smallint not null default 1, reps smallint not null,
  weight_kg numeric(6,1) not null default 0, created_at timestamptz not null default now());
insert into public.activities (id) values ('00000000-0000-4000-8000-0000000000aa');
insert into public.strength_sets (user_id, activity_id, date, exercise_key, exercise_name, muscle_group, reps)
  values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-0000000000aa','2026-12-01','squat','Squat','jambes',5);
SQL
echo "== migration deux fois (idempotente)"
bash $H psql -d rush -q -v ON_ERROR_STOP=1 -f supabase/migrations/2026-12-04_strength_sets_repos.sql
bash $H psql -d rush -q -v ON_ERROR_STOP=1 -f supabase/migrations/2026-12-04_strength_sets_repos.sql
bash $H psql -d rush -v ON_ERROR_STOP=1 <<'SQL'
select 'les séries existantes gardent rest_s vide' as controle, (select count(*) = 1 and bool_and(rest_s is null) from public.strength_sets) as ok;
update public.strength_sets set rest_s = 90;
select 'rest_s = 90 accepté' as controle, (select rest_s = 90 from public.strength_sets) as ok;
do $$ begin
  begin update public.strength_sets set rest_s = 3601; raise exception 'accepté à tort'; exception when check_violation then null; end;
  begin update public.strength_sets set rest_s = -1; raise exception 'accepté à tort'; exception when check_violation then null; end;
end $$;
select 'rest_s hors de 0-3600 refusé' as controle, true as ok;
SQL
