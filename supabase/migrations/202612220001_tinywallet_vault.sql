begin;

-- Financial content is encrypted in the browser. No statement files are stored here.
create table public.tinywallet_vaults (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 1 check (revision > 0),
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.tinywallet_vaults enable row level security;
revoke all on public.tinywallet_vaults from public, anon, authenticated;
grant select, insert, update, delete on public.tinywallet_vaults to authenticated;
create policy tinywallet_read_own on public.tinywallet_vaults for select to authenticated using ((select auth.uid()) = user_id);
create policy tinywallet_insert_own on public.tinywallet_vaults for insert to authenticated with check ((select auth.uid()) = user_id);
create policy tinywallet_update_own on public.tinywallet_vaults for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy tinywallet_delete_own on public.tinywallet_vaults for delete to authenticated using ((select auth.uid()) = user_id);
commit;
