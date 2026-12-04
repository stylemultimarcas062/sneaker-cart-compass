create type public.app_role as enum ('admin','user');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade not null, role app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.first_user_admin() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role='admin') then
    insert into public.user_roles(user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
revoke execute on function public.first_user_admin() from public, anon, authenticated;
create trigger on_auth_user_created_admin after insert on auth.users for each row execute function public.first_user_admin();

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique,
  description text not null default '',
  price_cents integer not null default 0,
  compare_cents integer,
  image_url text not null default '',
  sizes text[] not null default '{34,35,36,37,38,39,40,41,42,43}',
  active boolean not null default true,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "public reads active" on public.products for select to anon using (active);
create policy "auth reads products" on public.products for select to authenticated using (active or public.has_role(auth.uid(),'admin'));
create policy "admin writes products" on public.products for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null default 'Style Multimarcas',
  whatsapp text not null default '',
  announcement text not null default 'Frete grátis acima de R$ 299 • Parcele em até 6x sem juros',
  meta_pixel_id text not null default '',
  google_tag_id text not null default '',
  tiktok_pixel_id text not null default '',
  updated_at timestamptz not null default now()
);
grant select on public.settings to anon, authenticated;
grant update on public.settings to authenticated;
grant all on public.settings to service_role;
alter table public.settings enable row level security;
create policy "public reads settings" on public.settings for select to anon, authenticated using (true);
create policy "admin updates settings" on public.settings for update to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
insert into public.settings(id) values (1);

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  session_id text not null unique,
  customer_name text, email text, phone text,
  items jsonb not null default '[]',
  total_cents integer not null default 0,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update, delete on public.carts to authenticated;
grant all on public.carts to service_role;
alter table public.carts enable row level security;
create policy "admin carts" on public.carts for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number serial,
  session_id text,
  customer_name text not null, email text not null, phone text not null,
  cep text not null default '', address text not null default '', city text not null default '', state text not null default '',
  items jsonb not null default '[]',
  total_cents integer not null default 0,
  payment_method text not null default 'pix',
  status text not null default 'pendente',
  created_at timestamptz not null default now()
);
grant select, update, delete on public.orders to authenticated;
grant all on public.orders to service_role;
grant usage on sequence public.orders_number_seq to service_role;
alter table public.orders enable row level security;
create policy "admin orders" on public.orders for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));