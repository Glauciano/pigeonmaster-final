-- ============================================================
-- PigeonMaster AI — schema Supabase (Postgres)
-- Idempotente: limpa e recria tudo. Seguro porque o banco
-- começa vazio; se já houver dados, faça backup antes.
-- Cole este arquivo inteiro no SQL Editor e clique em Run.
-- ============================================================

drop trigger if exists on_auth_user_created on auth.users;
drop table if exists public.flights  cascade;
drop table if exists public.flocks   cascade;
drop table if exists public.pigeons  cascade;
drop table if exists public.profiles cascade;

create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  name       text not null,
  email      text not null,
  created_at timestamptz not null default now()
);

create table public.pigeons (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references public.profiles(id) on delete cascade,
  name       text not null,
  ring       text not null,
  sex        text not null check (sex in ('M','F','?')),
  born       date,
  notes      text,
  created_at timestamptz not null default now()
);
create index pigeons_owner_idx on public.pigeons(owner_id);

create table public.flocks (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles(id) on delete cascade,
  name        text not null,
  description text,
  created_at  timestamptz not null default now()
);
create index flocks_owner_idx on public.flocks(owner_id);

create table public.flights (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles(id) on delete cascade,
  name        text not null,
  date        date not null default current_date,
  distance_km integer not null default 0,
  location    text,
  pigeon_ids  uuid[] not null default '{}',
  notes       text,
  created_at  timestamptz not null default now()
);
create index flights_owner_idx on public.flights(owner_id);

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.pigeons  enable row level security;
alter table public.flocks   enable row level security;
alter table public.flights  enable row level security;

create policy "profiles_self_read"   on public.profiles for select using (auth.uid() = id);
create policy "profiles_self_update" on public.profiles for update using (auth.uid() = id);

create policy "pigeons_self_read"   on public.pigeons for select using (auth.uid() = owner_id);
create policy "pigeons_self_insert" on public.pigeons for insert with check (auth.uid() = owner_id);
create policy "pigeons_self_update" on public.pigeons for update using (auth.uid() = owner_id);
create policy "pigeons_self_delete" on public.pigeons for delete using (auth.uid() = owner_id);

create policy "flocks_self_read"   on public.flocks for select using (auth.uid() = owner_id);
create policy "flocks_self_insert" on public.flocks for insert with check (auth.uid() = owner_id);
create policy "flocks_self_update" on public.flocks for update using (auth.uid() = owner_id);
create policy "flocks_self_delete" on public.flocks for delete using (auth.uid() = owner_id);

create policy "flights_self_read"   on public.flights for select using (auth.uid() = owner_id);
create policy "flights_self_insert" on public.flights for insert with check (auth.uid() = owner_id);
create policy "flights_self_update" on public.flights for update using (auth.uid() = owner_id);
create policy "flights_self_delete" on public.flights for delete using (auth.uid() = owner_id);
