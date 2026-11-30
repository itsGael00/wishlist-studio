-- =====================================================================
-- 0009: el evento se comparte hasta que lo publicas (issue #27)
--
-- La tabla events ya tenía la columna status ('draft' = borrador,
-- 'published' = publicado, 'closed' = cerrado) desde la 0001, pero nadie
-- la usaba. Ahora:
--   - Mientras el evento está en borrador, nadie puede entrar como
--     invitado (aunque tenga el link y el código): ve "Muy pronto".
--   - En el panel, el link y el código salen hasta que le das "Publicar".
-- =====================================================================

-- 1. Igual que en la 0004, con UNA condición nueva al final (busca "0009"):
--    si el evento está en borrador, nadie tiene acceso. Como todas las
--    funciones guest_* usan esta, apartar, confirmar y sugerir también
--    quedan bloqueados en un borrador.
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
      -- Entró con el código vigente...
      s.code_version = e.access_code_version
      -- ...o ya apartó algo...
      or exists (select 1 from public.reservations r
                 where r.event_id = e.id and r.guest_token_hash = s.token_hash)
      -- ...o ya confirmó asistencia.
      or exists (select 1 from public.rsvps v
                 where v.event_id = e.id and v.guest_token_hash = s.token_hash)
    );
$$;

-- 2. ¿En qué estado está el evento de este link? La página del invitado
--    la usa para decidir entre "Muy pronto" (borrador) y pedir el código.
--    Solo regresa el estado: nada del evento (ni el título) se revela.
create or replace function public.guest_event_status(p_invite_token text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select e.status from public.events e where e.invite_token = p_invite_token;
$$;

revoke execute on function public.guest_event_access(text, text) from public, anon, authenticated;
revoke execute on function public.guest_event_status(text) from public, anon, authenticated;
grant execute on function public.guest_event_status(text) to service_role;

-- 3. Los eventos que YA compartiste (alguien ya entró) quedan publicados,
--    para no dejar fuera a nadie. Los demás se quedan en borrador.
update public.events e
set status = 'published'
where e.status = 'draft'
  and exists (select 1 from public.guest_sessions s where s.event_id = e.id);
