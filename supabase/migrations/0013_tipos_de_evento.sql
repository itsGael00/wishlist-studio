-- =====================================================================
-- 0013: menos tipos de evento (uno por estilo)
--
-- Antes había 9 tipos y varios se veían igual (Fiesta infantil y Baby
-- shower, Boda y Aniversario...). Ahora quedan 4, uno por estilo:
--   cumpleanos (Casual), boda (Romántico), infantil (Infantil),
--   graduacion (Minimalista).
--
-- El tipo solo SUGIERE un estilo: el estilo que ya eligió cada evento
-- (columna theme) NO cambia. Aquí solo cambiamos la etiqueta del tipo.
-- =====================================================================

-- 1. Los eventos con un tipo que ya no existe pasan al más parecido.
update public.events
set event_type = case event_type
  when 'aniversario' then 'boda'
  when 'baby_shower' then 'infantil'
  when 'reunion'     then 'cumpleanos'
  when 'cena'        then 'graduacion'
  else 'cumpleanos' -- 'otro'
end
where event_type not in ('cumpleanos', 'boda', 'infantil', 'graduacion');

-- 2. La regla de la columna y el valor por defecto, con la lista nueva.
--    (La regla de la 0010 se llama events_event_type_check: Postgres le
--    pone ese nombre solo.)
alter table public.events drop constraint if exists events_event_type_check;
alter table public.events
  add constraint events_event_type_check
    check (event_type in ('cumpleanos', 'boda', 'infantil', 'graduacion')),
  alter column event_type set default 'cumpleanos';
