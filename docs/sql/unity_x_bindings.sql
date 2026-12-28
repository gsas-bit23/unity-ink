-- Unity X <-> Wallet 1:1 durable binding schema for Supabase Postgres
-- Run once in the Supabase SQL Editor.
-- The app never uses the service role key. It calls the scoped RPC wrappers
-- below with the public anon key plus a server-only shared secret.

create table if not exists public.unity_x_bindings (
  x_user_id text primary key,
  wallet text not null unique check (wallet = lower(wallet)),
  x_username text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.unity_x_bindings enable row level security;

-- Lock down direct table access for anon and authenticated roles.
revoke all on table public.unity_x_bindings from anon, authenticated;

-- Atomically enforce 1 X account <-> 1 wallet binding.
-- Returns:
--   'ok'           - newly bound, or already bound to the same pair (username updated)
--   'x_taken'      - x_user_id is already bound to a different wallet
--   'wallet_taken' - wallet is already bound to a different x_user_id
create or replace function public.unity_bind_x(
  p_x_user_id text,
  p_wallet text,
  p_x_username text
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wallet text := lower(trim(p_wallet));
  v_existing_wallet text;
  v_existing_x_user_id text;
begin
  -- Check if this X user is already bound
  select wallet
    into v_existing_wallet
    from public.unity_x_bindings
   where x_user_id = p_x_user_id;

  if found then
    if v_existing_wallet = v_wallet then
      update public.unity_x_bindings
         set x_username = p_x_username,
             updated_at = now()
       where x_user_id = p_x_user_id;
      return 'ok';
    else
      return 'x_taken';
    end if;
  end if;

  -- Check if this wallet is already bound to a different X user
  select x_user_id
    into v_existing_x_user_id
    from public.unity_x_bindings
   where wallet = v_wallet;

  if found then
    return 'wallet_taken';
  end if;

  -- Attempt atomic insert; handle concurrent unique_violation races cleanly
  begin
    insert into public.unity_x_bindings (x_user_id, wallet, x_username)
    values (p_x_user_id, v_wallet, p_x_username);
    return 'ok';
  exception
    when unique_violation then
      select wallet
        into v_existing_wallet
        from public.unity_x_bindings
       where x_user_id = p_x_user_id;

      if found then
        if v_existing_wallet = v_wallet then
          update public.unity_x_bindings
             set x_username = p_x_username,
                 updated_at = now()
           where x_user_id = p_x_user_id;
          return 'ok';
        else
          return 'x_taken';
        end if;
      end if;

      select x_user_id
        into v_existing_x_user_id
        from public.unity_x_bindings
       where wallet = v_wallet;

      if found and v_existing_x_user_id <> p_x_user_id then
        return 'wallet_taken';
      end if;

      raise;
  end;
end;
$$;

revoke all on function public.unity_bind_x(text, text, text) from public, anon, authenticated;
grant execute on function public.unity_bind_x(text, text, text) to service_role;

-- Narrowly scoped server access.
-- Store only the SHA-256 hex hash of a random secret (32+ bytes) in a schema
-- that PostgREST does not expose. Replace <sha256-hex-of-UNITY_DB_SECRET>
-- before running. Never put the plaintext secret in this file.

create schema if not exists unity_private;
revoke all on schema unity_private from public, anon, authenticated;

create table if not exists unity_private.unity_db_secret (
  id smallint primary key default 1 check (id = 1),
  secret_sha256 text not null check (secret_sha256 ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);

alter table unity_private.unity_db_secret enable row level security;
revoke all on table unity_private.unity_db_secret from public, anon, authenticated;

insert into unity_private.unity_db_secret (id, secret_sha256)
values (1, '<sha256-hex-of-UNITY_DB_SECRET>')
on conflict (id) do update set secret_sha256 = excluded.secret_sha256;

create or replace function unity_private.unity_secret_ok(p_secret text)
returns boolean
language sql
stable
security definer
set search_path = unity_private, pg_temp
as $$
  select exists (
    select 1
      from unity_private.unity_db_secret
     where id = 1
       and p_secret is not null
       and secret_sha256 = encode(sha256(convert_to(p_secret, 'UTF8')), 'hex')
  );
$$;

revoke all on function unity_private.unity_secret_ok(text) from public, anon, authenticated;

create or replace function public.unity_bind_x_scoped(
  p_secret text,
  p_x_user_id text,
  p_wallet text,
  p_x_username text
)
returns text
language plpgsql
security definer
set search_path = public, unity_private, pg_temp
as $$
begin
  if not unity_private.unity_secret_ok(p_secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;
  return public.unity_bind_x(p_x_user_id, p_wallet, p_x_username);
end;
$$;

create or replace function public.unity_get_x_binding(
  p_secret text,
  p_x_user_id text
)
returns table (
  x_user_id text,
  wallet text,
  x_username text,
  created_at timestamptz,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = public, unity_private, pg_temp
as $$
begin
  if not unity_private.unity_secret_ok(p_secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;
  return query
    select b.x_user_id, b.wallet, b.x_username, b.created_at, b.updated_at
      from public.unity_x_bindings b
     where b.x_user_id = p_x_user_id
     limit 1;
end;
$$;

revoke all on function public.unity_bind_x_scoped(text, text, text, text) from public, anon, authenticated;
revoke all on function public.unity_get_x_binding(text, text) from public, anon, authenticated;
grant execute on function public.unity_bind_x_scoped(text, text, text, text) to anon;
grant execute on function public.unity_get_x_binding(text, text) to anon;
