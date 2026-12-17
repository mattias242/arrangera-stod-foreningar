-- Klubbrum i Supabase/Postgres: samma modell som worker/ (Cloudflare) och server/ (Node/PHP).
-- Kör i Supabase: SQL Editor -> klistra in -> Run. Inga konton: nyckeln i inbjudningslänken är behörigheten.
-- Tabellerna är stängda för direkt åtkomst; klienten anropar bara funktionerna arr_put, arr_del och arr_sync.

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

alter table public.arr_rooms enable row level security;
alter table public.arr_docs enable row level security;
revoke all on public.arr_rooms, public.arr_docs from anon, authenticated;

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

create or replace function public.arr_write(room_key text, doc_path text, doc_data jsonb, is_deleted boolean) returns bigint
language plpgsql security definer set search_path = public, extensions as $$
declare r text := public.arr_room(room_key); s bigint;
begin
  if not public.arr_valid_path(doc_path) then raise exception 'Ogiltig sökväg' using errcode = '22023'; end if;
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

create or replace function public.arr_put(room_key text, doc_path text, doc_data jsonb) returns bigint
language sql security definer set search_path = public, extensions as $$
  select public.arr_write(room_key, doc_path, doc_data, false)
$$;

create or replace function public.arr_del(room_key text, doc_path text) returns bigint
language sql security definer set search_path = public, extensions as $$
  select public.arr_write(room_key, doc_path, null, true)
$$;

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

revoke all on function public.arr_write(text, text, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.arr_put(text, text, jsonb), public.arr_del(text, text), public.arr_sync(text, bigint) to anon, authenticated;
