-- Unity X <-> Wallet 1:1 durable binding schema for Supabase Postgres
-- Run once in the Supabase SQL Editor (do not expose to anon/authenticated roles).

create table if not exists public.unity_x_bindings (
  x_user_id text primary key,
  wallet text not null unique check (wallet = lower(wallet)),
  x_username text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.unity_x_bindings enable row level security;

-- Lock down direct table access for anon and authenticated roles.
-- The server uses SUPABASE_SERVICE_ROLE_KEY which bypasses RLS.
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
