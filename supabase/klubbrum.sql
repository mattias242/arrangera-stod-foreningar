-- Klubbrum i Supabase/Postgres: samma modell som worker/ (Cloudflare) och server/ (Node/PHP).
-- Kör i Supabase: SQL Editor -> klistra in -> Run. Inga konton: nyckeln i inbjudningslänken är behörigheten.
-- Tabellerna är stängda för direkt åtkomst; klienten anropar bara funktionerna arr_put, arr_del, arr_sync,
-- arr_admin och arr_admin_claim. Klubbinfo (sökvägen club) kräver adminnyckeln från adminlänken.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.arr_rooms (
  room text primary key,
  seq bigint not null default 0
);

create table if not exists public.arr_docs (
  room text not null,
  path text not null,
  data jsonb,
  deleted boolean not null default false,
  seq bigint not null,
  primary key (room, path)
);
create index if not exists arr_docs_room_seq on public.arr_docs (room, seq);

create table if not exists public.arr_admins (
  room text primary key,
  admin text not null
);

alter table public.arr_rooms enable row level security;
alter table public.arr_docs enable row level security;
alter table public.arr_admins enable row level security;
revoke all on public.arr_rooms, public.arr_docs, public.arr_admins from anon, authenticated;

-- Rummet identifieras av SHA-256 av nyckeln, så att nyckeln aldrig lagras.
create or replace function public.arr_room(room_key text) returns text
language plpgsql immutable set search_path = public, extensions as $$
begin
  if room_key is null or room_key !~ '^[A-Za-z0-9_-]{22,128}$' then
    raise exception 'Saknar giltig klubbrumsnyckel' using errcode = '28000';
  end if;
  return encode(extensions.digest(room_key, 'sha256'), 'hex');
end $$;

-- Samma regel som validPath i core/core.js.
create or replace function public.arr_valid_path(doc_path text) returns boolean
language sql immutable as $$
  select doc_path is not null and length(doc_path) <= 200 and doc_path ~
    '^(club|events/[A-Za-z0-9_-]{1,64}(/(checks|people|msgs|log|aar)/[A-Za-z0-9_-]{1,64}|/answers/[A-Za-z0-9_-]{1,64}-[A-Za-z0-9_-]{1,64})?)$'
$$;

-- Samma regel som needsAdmin i core/core.js.
create or replace function public.arr_needs_admin(doc_path text) returns boolean
language sql immutable as $$ select doc_path = 'club' $$;

-- Är admin_key rummets administratör?
create or replace function public.arr_is_admin(r text, admin_key text) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select admin_key is not null and admin_key ~ '^[A-Za-z0-9_-]{22,128}$' and exists (
    select 1 from arr_admins a where a.room = r and a.admin = encode(extensions.digest(admin_key, 'sha256'), 'hex'))
$$;

drop function if exists public.arr_write(text, text, jsonb, boolean);
create or replace function public.arr_write(room_key text, doc_path text, doc_data jsonb, is_deleted boolean, admin_key text) returns bigint
language plpgsql security definer set search_path = public, extensions as $$
declare r text := public.arr_room(room_key); s bigint;
begin
  if not public.arr_valid_path(doc_path) then raise exception 'Ogiltig sökväg' using errcode = '22023'; end if;
  if public.arr_needs_admin(doc_path) and not public.arr_is_admin(r, admin_key) then
    raise exception 'Kräver adminlänken' using errcode = '42501';
  end if;
  if doc_data is not null and (jsonb_typeof(doc_data) <> 'object' or octet_length(doc_data::text) > 65536) then
    raise exception 'Ogiltigt dokument' using errcode = '22023';
  end if;
  insert into arr_rooms (room, seq) values (r, 1)
    on conflict (room) do update set seq = arr_rooms.seq + 1
    returning seq into s;
  insert into arr_docs (room, path, data, deleted, seq) values (r, doc_path, doc_data, is_deleted, s)
    on conflict (room, path) do update set data = excluded.data, deleted = excluded.deleted, seq = excluded.seq;
  return s;
end $$;

drop function if exists public.arr_put(text, text, jsonb);
create or replace function public.arr_put(room_key text, doc_path text, doc_data jsonb, admin_key text default null) returns bigint
language sql security definer set search_path = public, extensions as $$
  select public.arr_write(room_key, doc_path, doc_data, false, admin_key)
$$;

drop function if exists public.arr_del(text, text);
create or replace function public.arr_del(room_key text, doc_path text, admin_key text default null) returns bigint
language sql security definer set search_path = public, extensions as $$
  select public.arr_write(room_key, doc_path, null, true, admin_key)
$$;

-- { claimed, admin } som GET /api/admin.
create or replace function public.arr_admin(room_key text, admin_key text default null) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare r text := public.arr_room(room_key);
begin
  return jsonb_build_object('claimed', exists (select 1 from arr_admins where room = r), 'admin', public.arr_is_admin(r, admin_key));
end $$;

-- Först till kvarn, som POST /api/admin.
create or replace function public.arr_admin_claim(room_key text, admin_key text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := public.arr_room(room_key);
begin
  if admin_key is null or admin_key !~ '^[A-Za-z0-9_-]{22,128}$' then
    raise exception 'Saknar giltig adminnyckel' using errcode = '22023';
  end if;
  insert into arr_admins (room, admin) values (r, encode(extensions.digest(admin_key, 'sha256'), 'hex')) on conflict (room) do nothing;
  if not public.arr_is_admin(r, admin_key) then raise exception 'Klubbrummet har redan en administratör' using errcode = '42501'; end if;
  return jsonb_build_object('ok', true, 'admin', true);
end $$;

-- Ändringar sedan cursor, högst 500 per anrop. Svarar som /api/sync.
create or replace function public.arr_sync(room_key text, since bigint default 0) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare r text := public.arr_room(room_key); docs jsonb; cur bigint; n int;
begin
  select coalesce(jsonb_agg(jsonb_build_object('path', path, 'data', case when deleted then null else data end,
           'deleted', deleted, 'seq', seq) order by seq), '[]'::jsonb), max(seq), count(*)
    into docs, cur, n
    from (select * from arr_docs where room = r and seq > coalesce(since, 0) order by seq limit 500) d;
  return jsonb_build_object('docs', docs, 'cursor', coalesce(cur, coalesce(since, 0)), 'more', n = 500);
end $$;

revoke all on function public.arr_write(text, text, jsonb, boolean, text), public.arr_is_admin(text, text) from public, anon, authenticated;
grant execute on function public.arr_put(text, text, jsonb, text), public.arr_del(text, text, text), public.arr_sync(text, bigint),
  public.arr_admin(text, text), public.arr_admin_claim(text, text) to anon, authenticated;
