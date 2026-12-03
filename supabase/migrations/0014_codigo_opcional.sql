-- =====================================================================
-- 0014: el código de acceso es opcional
--
-- Nuevo interruptor en Configuración: "Pedir código de acceso".
--   Encendido (como hasta hoy): el invitado escribe el código.
--   Apagado: con el link basta. El invitado toca "Ver invitación" y entra.
--
-- Cómo funciona por dentro:
--   - Quien entra SIN código queda con code_version = 0. Las versiones
--     reales empiezan en 1, así que 0 nunca es "el código vigente".
--   - guest_event_access deja pasar cualquier sesión si el código está
--     apagado. Si lo vuelves a encender, las sesiones con versión 0
--     necesitan el código (salvo quien ya apartó o confirmó, como siempre).
-- =====================================================================

-- 1. La opción nueva. Encendida por defecto: nada cambia hasta que la apagues.
alter table public.event_settings
  add column require_access_code boolean not null default true;


-- 2. ¿Este navegador puede ver el evento? Igual que en la 0009, con UNA
--    condición nueva (busca "0014").
create or replace function public.guest_event_access(p_invite_token text, p_guest_token text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select e.id
  from public.events e
  join public.guest_sessions s
    on s.event_id = e.id
   and s.token_hash = public.hash_guest_token(p_guest_token)
  where e.invite_token = p_invite_token
    and e.status <> 'draft' -- 0009: un borrador no se comparte
    and (
      -- 0014: el anfitrión apagó el código: basta con haber entrado.
      exists (select 1 from public.event_settings st
              where st.event_id = e.id and not st.require_access_code)
      -- Entró con el código vigente...
      or s.code_version = e.access_code_version
      -- ...o ya apartó algo...
      or exists (select 1 from public.reservations r
                 where r.event_id = e.id and r.guest_token_hash = s.token_hash)
      -- ...o ya confirmó asistencia.
      or exists (select 1 from public.rsvps v
                 where v.event_id = e.id and v.guest_token_hash = s.token_hash)
    );
$$;


-- 3. Entrar. Igual que en la 0005, pero si el código está apagado no se
--    revisa (ni cuenta como intento fallido). Los límites por IP siguen.
create or replace function public.guest_enter(
  p_invite_token text,
  p_code         text,
  p_ip           text,
  p_guest_token  text
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_event      record;
  v_code       text;
  v_ip         text := left(coalesce(nullif(p_ip, ''), 'desconocida'), 100);
  v_hash       text := public.hash_guest_token(p_guest_token);
  v_fails_ip   int;
  v_fails_all  int;
  v_requerido  boolean;
begin
  select e.id, e.access_code, e.access_code_version
    into v_event
  from public.events e
  where e.invite_token = p_invite_token;

  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;

  if coalesce(length(p_guest_token), 0) < 32 then
    return jsonb_build_object('status', 'error');
  end if;

  -- 0014: ¿este evento pide código?
  select coalesce(st.require_access_code, true) into v_requerido
  from public.event_settings st where st.event_id = v_event.id;
  v_requerido := coalesce(v_requerido, true);

  if not v_requerido then
    -- Sin código: solo el límite de sesiones nuevas por IP.
    if not exists (select 1 from public.guest_sessions s
                   where s.event_id = v_event.id and s.token_hash = v_hash) then
      if not public.guest_take_slot(v_event.id, v_ip, 'enter') then
        return jsonb_build_object('status', 'too_fast');
      end if;
    end if;

    -- Versión 0 = entró sin código. Si ya tenía una sesión, se queda
    -- con su versión (no le quitamos el código que ya escribió).
    insert into public.guest_sessions (event_id, token_hash, code_version)
    values (v_event.id, v_hash, 0)
    on conflict (event_id, token_hash) do update
      set last_seen_at = now();

    return jsonb_build_object('status', 'ok');
  end if;

  -- De aquí para abajo, igual que la 0005.
  delete from public.access_attempts where created_at < now() - interval '1 day';

  select count(*) filter (where a.ip = v_ip), count(*)
    into v_fails_ip, v_fails_all
  from public.access_attempts a
  where a.event_id = v_event.id
    and a.created_at > now() - interval '15 minutes';

  if v_fails_ip >= 5 or v_fails_all >= 50 then
    return jsonb_build_object('status', 'blocked');
  end if;

  v_code := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));

  if v_code <> v_event.access_code then
    insert into public.access_attempts (event_id, ip) values (v_event.id, v_ip);
    return jsonb_build_object('status', 'wrong', 'remaining', greatest(0, 4 - v_fails_ip));
  end if;

  if not exists (select 1 from public.guest_sessions s
                 where s.event_id = v_event.id and s.token_hash = v_hash) then
    if not public.guest_take_slot(v_event.id, v_ip, 'enter') then
      return jsonb_build_object('status', 'too_fast');
    end if;
  end if;

  delete from public.access_attempts a where a.event_id = v_event.id and a.ip = v_ip;

  insert into public.guest_sessions (event_id, token_hash, code_version)
  values (v_event.id, v_hash, v_event.access_code_version)
  on conflict (event_id, token_hash) do update
    set code_version = excluded.code_version,
        last_seen_at = now();

  return jsonb_build_object('status', 'ok');
end;
$$;


-- 4. ¿El link pide código? La página del invitado lo usa para mostrar
--    "Escribe el código" o solo el botón "Ver invitación".
--    Solo regresa true/false: nada del evento se revela.
create or replace function public.guest_code_required(p_invite_token text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(st.require_access_code, true)
  from public.events e
  left join public.event_settings st on st.event_id = e.id
  where e.invite_token = p_invite_token;
$$;


-- 5. Permisos: igual que las demás guest_*, solo la llave secreta del servidor.
--    (create or replace conserva los permisos de una función que ya existía;
--    los repetimos por si acaso.)
revoke execute on function public.guest_event_access(text, text) from public, anon, authenticated;
revoke execute on function public.guest_enter(text, text, text, text) from public, anon, authenticated;
revoke execute on function public.guest_code_required(text) from public, anon, authenticated;
grant execute on function public.guest_enter(text, text, text, text) to service_role;
grant execute on function public.guest_code_required(text) to service_role;
