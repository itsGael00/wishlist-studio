-- =====================================================================
-- 0007 (parte 2): rango de sugerencias con 0 = "sin límite"
--
-- La tabla event_settings tenía (desde la 0001) la regla
-- "suggestion_min_price <= suggestion_max_price". Con el cambio de que
-- 0 significa "sin límite de ese lado", mínimo 100 y máximo 0 es válido
-- (al menos $100, sin tope), pero la regla vieja lo rechazaba y el
-- panel decía "No se pudo guardar".
--
-- Nueva regla: si las sugerencias están encendidas, los dos precios deben
-- existir (0 o más, eso ya lo revisan sus propios CHECK) y, solo cuando los
-- dos son mayores a 0, el mínimo no puede pasar al máximo.
-- =====================================================================

alter table public.event_settings drop constraint suggestions_need_range;

alter table public.event_settings add constraint suggestions_need_range
  check (not allow_suggestions or (
    suggestion_min_price is not null
    and suggestion_max_price is not null
    and (suggestion_min_price = 0
         or suggestion_max_price = 0
         or suggestion_min_price <= suggestion_max_price)));
