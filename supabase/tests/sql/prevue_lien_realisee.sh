#!/bin/bash
# Test LOCAL (Postgres jetable, jamais la vraie base) : le lien prévue → faite (migration 2026-12-08_prevue_lien_realisee.sql).
# Usage : bash supabase/tests/sql/prevue_lien_realisee.sh      (prérequis : brew install postgresql@17)
set -e
cd "$(dirname "$0")/../../.."
H=${LOCAL_PG:-supabase/tests/sql/local_pg.sh}
bash $H start >/dev/null 2>&1 || true
bash $H reset
bash $H psql -d rush -q -v ON_ERROR_STOP=1 <<'SQL'
create table public.activities (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, name text);
create table public.activity_planned (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, date date not null, sport text);
insert into auth.users (id, email) values ('00000000-0000-4000-8000-00000000000a','a@t'), ('00000000-0000-4000-8000-00000000000b','b@t');
insert into public.activities (id, user_id, name) values
 ('aaaaaaaa-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000a', 'A1'),
 ('aaaaaaaa-0000-4000-8000-000000000002', '00000000-0000-4000-8000-00000000000a', 'A2'),
 ('bbbbbbbb-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000b', 'B1');
insert into public.activity_planned (id, user_id, date, sport) values
 ('11111111-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000a', '2026-11-07', 'run'),
 ('11111111-0000-4000-8000-000000000002', '00000000-0000-4000-8000-00000000000a', '2026-11-08', 'run');
SQL
M=supabase/migrations/2026-12-08_prevue_lien_realisee.sql
bash $H psql -d rush -q -v ON_ERROR_STOP=1 -f $M
bash $H psql -d rush -q -v ON_ERROR_STOP=1 -f $M   # idempotente : la deuxième fois ne casse rien
echo "--- 1. lier sa propre activité : doit réussir"
bash $H psql -d rush -q -v ON_ERROR_STOP=1 -c "update public.activity_planned set activite_liee_id='aaaaaaaa-0000-4000-8000-000000000001' where id='11111111-0000-4000-8000-000000000001';"
echo "--- 2. lier l'activité d'un AUTRE utilisateur : doit échouer"
if bash $H psql -d rush -q -v ON_ERROR_STOP=1 -c "update public.activity_planned set activite_liee_id='bbbbbbbb-0000-4000-8000-000000000001' where id='11111111-0000-4000-8000-000000000002';" 2>/dev/null; then echo "ECHEC : lien vers l'activité d'un autre accepté"; exit 1; else echo "ok, refusé"; fi
echo "--- 3. la même activité sur deux prévues : doit échouer"
if bash $H psql -d rush -q -v ON_ERROR_STOP=1 -c "update public.activity_planned set activite_liee_id='aaaaaaaa-0000-4000-8000-000000000001' where id='11111111-0000-4000-8000-000000000002';" 2>/dev/null; then echo "ECHEC : doublon accepté"; exit 1; else echo "ok, refusé"; fi
echo "--- 4. un lien ET « aucune » : doit échouer"
if bash $H psql -d rush -q -v ON_ERROR_STOP=1 -c "update public.activity_planned set liee_aucune=true where id='11111111-0000-4000-8000-000000000001';" 2>/dev/null; then echo "ECHEC : incohérence acceptée"; exit 1; else echo "ok, refusé"; fi
echo "--- 5. supprimer l'activité faite : le lien se vide, la prévue reste"
bash $H psql -d rush -q -v ON_ERROR_STOP=1 -c "delete from public.activities where id='aaaaaaaa-0000-4000-8000-000000000001';"
bash $H psql -d rush -At -c "select count(*) filter (where activite_liee_id is null), count(*) from public.activity_planned;" | grep -qx '2|2' && echo "ok" || { echo "ECHEC : suppression"; exit 1; }
echo "TOUT EST BON"
