-- Lien entre une séance prévue et la séance faite qui lui correspond (8 déc. 2026).
-- L'app relie d'abord toute seule (même jour, même sport, durée proche) sans rien écrire ; cette colonne ne garde que le choix de l'utilisateur :
--   `activite_liee_id` : l'activité faite choisie à la main pour cette prévue (null = on laisse l'app décider) ;
--   `liee_aucune`      : « aucune séance faite ne correspond » (l'app ne doit pas relier toute seule).
-- Idempotente. RLS inchangée (auth.uid() = user_id, aucun accès anon). Le lien ne peut viser qu'une activité du MÊME utilisateur (clé composite, comme programme_id).

-- La clé composite (id, user_id) de activities, nécessaire à la clé étrangère ci-dessous
do $$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.activities'::regclass and conname = 'activities_id_user_id_key') then
    alter table public.activities add constraint activities_id_user_id_key unique (id, user_id);
  end if;
end $$;

alter table public.activity_planned add column if not exists activite_liee_id uuid;
alter table public.activity_planned add column if not exists liee_aucune boolean not null default false;

do $$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.activity_planned'::regclass and conname = 'activity_planned_activite_liee_fk') then
    alter table public.activity_planned add constraint activity_planned_activite_liee_fk
      foreign key (activite_liee_id, user_id) references public.activities (id, user_id) on delete set null (activite_liee_id);
  end if;
  -- Un lien et « aucune » ne vont pas ensemble
  if not exists (select 1 from pg_constraint where conrelid = 'public.activity_planned'::regclass and conname = 'activity_planned_lien_coherent') then
    alter table public.activity_planned add constraint activity_planned_lien_coherent check (not (liee_aucune and activite_liee_id is not null));
  end if;
end $$;

-- Une activité faite ne correspond qu'à UNE séance prévue
create unique index if not exists idx_activity_planned_activite_liee on public.activity_planned (activite_liee_id) where activite_liee_id is not null;

comment on column public.activity_planned.activite_liee_id is 'Activité faite choisie à la main pour cette séance prévue (null = lien automatique côté app).';
comment on column public.activity_planned.liee_aucune is 'true = aucune séance faite ne correspond (pas de lien automatique).';
