-- =====================================================================
-- 0011: la página del invitado conoce el estilo del evento (diseño, PR 3)
--
-- Una función chiquita que regresa SOLO el estilo de la invitación
-- (theme + theme_overrides) de un link. Se usa en todas las pantallas
-- del invitado: "Muy pronto", la del código y la invitación completa.
--
-- ¿Revela algo sin código? Solo colores, letras y emojis de fondo: ni el
-- título, ni la fecha, ni los regalos (RN-06b se sigue cumpliendo).
-- =====================================================================

create or replace function public.guest_event_theme(p_invite_token text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('theme', e.theme, 'theme_overrides', e.theme_overrides)
  from public.events e
  where e.invite_token = p_invite_token;
$$;

-- Igual que las demás guest_*: solo el servidor (llave secreta) la llama.
revoke execute on function public.guest_event_theme(text) from public, anon, authenticated;
grant execute on function public.guest_event_theme(text) to service_role;
