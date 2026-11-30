-- =====================================================================
-- 0008: eliminar a un invitado desde Asistencia (issue #18)
--
-- Antes, "Borrar" solo quitaba su confirmación. Ahora quita TODO lo de
-- esa persona en el evento:
--   1. Sus apartados → esos regalos vuelven a estar disponibles.
--   2. Su sesión (guest_sessions) → si vuelve a abrir el link, le pide
--      el código otra vez.
--   3. Su confirmación de asistencia.
--
-- Por qué una función y no tres deletes desde Next.js: el anfitrión no
-- puede tocar guest_sessions (es una tabla solo para el servidor) y así
-- los tres pasos pasan juntos o no pasa ninguno (una transacción).
-- =====================================================================

create or replace function public.host_remove_guest(p_event_id uuid, p_rsvp_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_hash     text;
  v_released int;
begin
  -- Solo el dueño del evento. auth.uid() es el anfitrión que llama.
  if auth.uid() is null or not exists (
    select 1 from public.events e where e.id = p_event_id and e.owner_id = auth.uid()
  ) then
    return jsonb_build_object('status', 'not_found');
  end if;

  select v.guest_token_hash into v_hash
  from public.rsvps v
  where v.id = p_rsvp_id and v.event_id = p_event_id;

  if v_hash is null then
    return jsonb_build_object('status', 'not_found');
  end if;

  -- 1. Sus regalos vuelven a estar disponibles.
  delete from public.reservations r
  where r.event_id = p_event_id and r.guest_token_hash = v_hash;
  get diagnostics v_released = row_count;

  -- 2. Su sesión: la cookie de su navegador deja de servir.
  delete from public.guest_sessions s
  where s.event_id = p_event_id and s.token_hash = v_hash;

  -- 3. Su confirmación.
  delete from public.rsvps v
  where v.id = p_rsvp_id and v.event_id = p_event_id;

  return jsonb_build_object('status', 'ok', 'released', v_released);
end;
$$;

-- La llama el anfitrión con su sesión (authenticated). Nadie más.
revoke execute on function public.host_remove_guest(uuid, uuid) from public, anon;
grant execute on function public.host_remove_guest(uuid, uuid) to authenticated;
