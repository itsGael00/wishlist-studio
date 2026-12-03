-- =====================================================================
-- 0012: dejar que el anfitrión guarde el diseño de su evento
--
-- El problema: en la 0003 cambiamos los permisos de events a "por
-- columna" (el anfitrión solo puede escribir title, description,
-- starts_at, location_text, cover_image_url y status). Cuando la 0010
-- agregó event_type, theme y theme_overrides, NO les dimos permiso.
-- Resultado: Postgres rechazaba el guardado con "permission denied" y la
-- app mostraba "No se pudo guardar. Intenta de nuevo." (pestaña Diseño)
-- y también fallaba al crear un evento nuevo.
--
-- El arreglo: darle permiso a esas tres columnas. RLS sigue igual: solo
-- puedes crear o editar TUS eventos, y lib/temas.ts revisa los valores.
-- =====================================================================

grant insert (event_type, theme, theme_overrides) on public.events to authenticated;
grant update (event_type, theme, theme_overrides) on public.events to authenticated;
