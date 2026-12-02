-- =====================================================================
-- 0010: estilos de la invitación (nuevo diseño, PR 2)
--
-- Tres columnas nuevas en events:
--   event_type       tipo de evento (cumpleaños, boda...). Sugiere un estilo.
--   theme            estilo base: romantico, infantil, minimalista o casual.
--   theme_overrides  ajustes de "Personalización avanzada" (jsonb). Vacío = {}.
--
-- La lista de valores válidos vive en lib/temas.ts y la revisa zod en el
-- servidor. Aquí la base de datos solo pone un "piso" de seguridad:
-- valores conocidos y un jsonb chico que sea un objeto.
--
-- Los eventos que ya existen quedan como "otro" + "minimalista".
-- Podrás cambiarlos en la pestaña Diseño (PR 4).
-- =====================================================================

alter table public.events
  add column event_type text not null default 'otro'
    check (event_type in ('cumpleanos', 'infantil', 'boda', 'aniversario',
                          'baby_shower', 'graduacion', 'reunion', 'cena', 'otro')),
  add column theme text not null default 'minimalista'
    check (theme in ('romantico', 'infantil', 'minimalista', 'casual')),
  add column theme_overrides jsonb not null default '{}'::jsonb
    check (jsonb_typeof(theme_overrides) = 'object'
           and pg_column_size(theme_overrides) <= 2048);

-- No hacen falta permisos ni políticas nuevas: las de events (0001) ya
-- dejan al dueño ver y editar sus propios eventos, columnas nuevas incluidas.
