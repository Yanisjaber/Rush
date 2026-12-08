-- ============================================================
-- health_metrics : un plafond plus large et une vérification par requête (08/12/2026).
--
-- Pourquoi : l'import de TOUT l'historique des appareils (Apple Santé, puis les autres) écrit une ligne par jour et par mesure :
-- 25 mesures × 365 jours × plusieurs années dépasse vite les 50 000 lignes de l'ancien plafond.
-- Et l'ancien garde-fou comptait les lignes du compte à CHAQUE ligne insérée : avec des centaines de milliers de lignes, un import n'aurait jamais fini.
--
-- Ce qui change :
--   - le plafond passe à 600 000 lignes par compte (pas de stockage détourné, mais de la place pour des années d'historique) ;
--   - il est vérifié une seule fois par requête (déclencheur « après insertion » par instruction, comme les autres tables : voir 2026-10-28_plafonds_stockage.sql) ;
--   - le déclencheur par ligne ne fait plus que mettre à jour `updated_at`.
--
-- Relançable sans risque. Retour arrière : supprimer `plafond_health_metrics` et remettre le comptage dans `health_metrics_garde_fous`.
-- ============================================================

create or replace function public.health_metrics_garde_fous() returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists plafond_health_metrics on public.health_metrics;
create trigger plafond_health_metrics
  after insert on public.health_metrics
  referencing new table as nouvelles
  for each statement execute function public.trg_plafond_lignes(600000);

comment on table public.health_metrics is 'Données de santé d''un compte : une ligne par jour, mesure et source (manual, garmin, apple_sante, whoop, strava…). RLS auth.uid() = user_id, supprimées avec le compte. Plafond : 600 000 lignes par compte.';
