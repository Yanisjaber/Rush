-- Temps de récupération noté série par série : combien de secondes tu as récupéré APRÈS cette série, avant la suivante.
-- Facultatif : la colonne reste vide pour toutes les séries existantes et pour celles où rien n'est enregistré. Relançable sans risque (idempotente).
--
-- Sécurité : aucune nouvelle table ni nouveau droit. La colonne est dans strength_sets, dont la RLS (auth.uid() = user_id) s'applique
-- à toute la ligne : chacun ne lit et n'écrit que ses propres séries. La contrainte borne la valeur (0 à 3600 s) côté base, en plus du client.

alter table public.strength_sets add column if not exists rest_s smallint;
comment on column public.strength_sets.rest_s is 'Secondes de récupération après cette série, avant la suivante (facultatif).';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'strength_sets_rest_borne' and conrelid = 'public.strength_sets'::regclass) then
    alter table public.strength_sets add constraint strength_sets_rest_borne check (rest_s is null or (rest_s between 0 and 3600));
  end if;
end $$;
