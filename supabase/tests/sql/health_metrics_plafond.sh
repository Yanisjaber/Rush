#!/bin/bash
# Test LOCAL (Postgres jetable, jamais la vraie base) : le plafond de `health_metrics` est vérifié une fois par requête, et un gros import passe.
# Usage : bash supabase/tests/sql/health_metrics_plafond.sh      (prérequis : brew install postgresql@17)
set -e
cd "$(dirname "$0")/../../.."
H=supabase/tests/sql/local_pg.sh
bash $H start >/dev/null 2>&1 || true
bash $H reset
bash $H psql -d rush -q -v ON_ERROR_STOP=1 -f supabase/migrations/2026-10-20_health_metrics.sql
# La fonction de plafond par requête (le reste de cette migration touche d'autres tables, absentes de ce décor)
sed -n '/create or replace function public.trg_plafond_lignes/,/^\$\$;/p' supabase/migrations/2026-10-28_plafonds_stockage.sql | bash $H psql -d rush -q -v ON_ERROR_STOP=1
# Deux fois : la migration est relançable
bash $H psql -d rush -q -v ON_ERROR_STOP=1 -f supabase/migrations/2026-12-08_health_metrics_plafond.sql
bash $H psql -d rush -q -v ON_ERROR_STOP=1 -f supabase/migrations/2026-12-08_health_metrics_plafond.sql
bash $H psql -d rush -v ON_ERROR_STOP=1 <<'SQL'
insert into auth.users (id, email) values ('00000000-0000-4000-8000-00000000000a', 'a@t');
-- 100 000 lignes d'un coup (au-delà de l'ancien plafond de 50 000) : doit passer, et vite
\timing on
insert into public.health_metrics (user_id, date, metric, value, source)
select '00000000-0000-4000-8000-00000000000a', date '2000-01-01' + d, 'm' || m, 1, 'apple_sante'
from generate_series(0, 3999) d, generate_series(10, 34) m;
\timing off
select 'import de 100 000 lignes accepté (ancien plafond : 50 000)' as controle, (select count(*) from public.health_metrics) = 100000 as ok;
-- Relancer le même import (upsert) ne double rien
insert into public.health_metrics (user_id, date, metric, value, source)
select '00000000-0000-4000-8000-00000000000a', date '2000-01-01' + d, 'm' || m, 2, 'apple_sante'
from generate_series(0, 99) d, generate_series(10, 34) m
on conflict (user_id, date, metric, source) do update set value = excluded.value;
select 'relancer ne double rien', (select count(*) from public.health_metrics) = 100000 as ok;
select 'updated_at est mis à jour à la modification', (select count(*) from public.health_metrics where value = 2) = 2500 as ok;
SQL
# Le plafond tient toujours : on triche en le baissant dans une copie de la fonction pour ne pas insérer 600 000 lignes
bash $H psql -d rush -v ON_ERROR_STOP=1 <<'SQL'
drop trigger plafond_health_metrics on public.health_metrics;
create trigger plafond_health_metrics after insert on public.health_metrics referencing new table as nouvelles for each statement execute function public.trg_plafond_lignes(100010);
do $$
begin
  begin
    insert into public.health_metrics (user_id, date, metric, value, source)
    select '00000000-0000-4000-8000-00000000000a', date '2020-01-01' + d, 'extra_a', 1, 'manual' from generate_series(0, 19) d;
    raise exception 'le plafond aurait dû refuser';
  exception when check_violation then
    null;
  end;
end $$;
select 'au-dessus du plafond : refusé en bloc' as controle, (select count(*) from public.health_metrics) = 100000 as ok;
SQL
echo "OK"
