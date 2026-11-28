-- =====================================================================
-- 0007: el rango de precio de las sugerencias es solo una guía (issue #33)
--
-- Antes (0006) la base de datos rechazaba una sugerencia con precio fuera
-- del rango mínimo-máximo del anfitrión. Ahora acepta cualquier precio
-- mayor a 0. El invitado sigue viendo el rango como sugerencia.
--
-- Es la misma función guest_suggest de la 0006 con un solo cambio (busca
-- "0007"). Como los parámetros no cambian, basta con "create or replace":
-- no hace falta borrar la vieja ni volver a dar permisos, pero los
-- repetimos para que el archivo se entienda solo.
-- =====================================================================

create or replace function public.guest_suggest(
  p_invite_token text,
  p_guest_token  text,
  p_guest_name   text,
  p_gift_name    text,
  p_price        numeric,
  p_description  text,
  p_ip           text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_event_id    uuid;
  v_hash        text := public.hash_guest_token(p_guest_token);
  v_name        text := btrim(coalesce(p_guest_name, ''));
  v_gift_name   text := btrim(coalesce(p_gift_name, ''));
  v_description text := nullif(btrim(coalesce(p_description, '')), '');
  v_settings    record;
  v_gift_id     uuid;
begin
  v_event_id := public.guest_event_access(p_invite_token, p_guest_token);
  if v_event_id is null then
    return jsonb_build_object('status', 'no_access');
  end if;

  select s.allow_suggestions
    into v_settings
  from public.event_settings s where s.event_id = v_event_id;

  if not coalesce(v_settings.allow_suggestions, false) then
    return jsonb_build_object('status', 'disabled');
  end if;

  if char_length(v_name) not between 1 and 80
     or char_length(v_gift_name) not between 1 and 120
     or char_length(coalesce(v_description, '')) > 300 then
    return jsonb_build_object('status', 'invalid');
  end if;

  -- RN-02 (cambiado en la 0007, issue #33): el rango del anfitrión es solo
  -- una guía. El precio es obligatorio y debe ser mayor a 0, nada más.
  -- (Mantenemos el nombre 'out_of_range' para no cambiar el código de la app.)
  if p_price is null or p_price <= 0 then
    return jsonb_build_object('status', 'out_of_range');
  end if;

  -- Nace apartado, así que cuenta para el máximo de 5 apartados.
  if (select count(*) from public.reservations r
      where r.event_id = v_event_id and r.guest_token_hash = v_hash) >= 5 then
    return jsonb_build_object('status', 'limit');
  end if;

  -- Máximo 3 sugerencias por invitado (aunque luego las cancele).
  if (select count(*) from public.gifts g
      where g.event_id = v_event_id and g.suggested_by_hash = v_hash) >= 3 then
    return jsonb_build_object('status', 'suggest_limit');
  end if;

  if not public.guest_take_slot(v_event_id, p_ip, 'suggest') then
    return jsonb_build_object('status', 'too_fast');
  end if;

  -- El regalo nuevo va al final de la lista.
  insert into public.gifts (event_id, name, description, price_estimate, position, source, suggested_by_hash)
  values (
    v_event_id,
    v_gift_name,
    v_description,
    round(p_price, 2),
    coalesce((select max(g.position) + 1 from public.gifts g where g.event_id = v_event_id), 0),
    'guest_suggestion',
    v_hash)
  returning id into v_gift_id;

  -- Y queda apartado por quien lo sugirió (RF-25).
  insert into public.reservations (gift_id, event_id, guest_name, guest_token_hash)
  values (v_gift_id, v_event_id, v_name, v_hash);

  update public.guest_sessions set guest_name = v_name
  where event_id = v_event_id and token_hash = v_hash;

  return jsonb_build_object('status', 'ok');
end;
$$;

revoke execute on function public.guest_suggest(text, text, text, text, numeric, text, text)
  from public, anon, authenticated;
grant execute on function public.guest_suggest(text, text, text, text, numeric, text, text)
  to service_role;
