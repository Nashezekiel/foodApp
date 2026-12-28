-- Apply after creating the Supabase project. This schema stores restaurant
-- operations in Postgres; all privileged writes go through the Express API.

create extension if not exists pgcrypto;

create table if not exists public.meals (
  id bigint primary key,
  name text not null,
  category text not null,
  price numeric(12, 2) not null check (price >= 0),
  rating numeric(3, 2) not null default 0,
  reviews bigint not null default 0,
  image text not null default '',
  description text not null default '',
  available boolean not null default true
);

alter table public.meals add column if not exists spicy_level integer not null default 0;
alter table public.meals add column if not exists stock_status text not null default 'in_stock';
alter table public.meals add column if not exists stock_quantity integer;
alter table public.meals add column if not exists low_stock_threshold integer not null default 5;
alter table public.meals add column if not exists updated_at timestamptz not null default now();

create sequence if not exists public.meals_id_seq;
alter sequence public.meals_id_seq owned by public.meals.id;
alter table public.meals alter column id set default nextval('public.meals_id_seq');

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'meals' and column_name = 'spicylevel'
  ) then
    execute 'update public.meals set spicy_level = coalesce(nullif(to_jsonb(meals)->>''spicylevel'', '''')::integer, spicy_level)';
  end if;
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'meals' and column_name = 'stockstatus'
  ) then
    execute 'update public.meals set stock_status = coalesce(nullif(to_jsonb(meals)->>''stockstatus'', ''''), stock_status)';
  end if;
end $$;

insert into public.meals (
  id, name, category, price, rating, reviews, image, spicy_level,
  available, stock_status, description
)
values
  (101, 'Semo', 'Swallow', 500, 4.8, 110, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 0, true, 'in_stock', 'Fluffy and smooth Semolina swallow, perfectly steamed.'),
  (102, 'Amala', 'Swallow', 500, 4.9, 165, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 0, true, 'in_stock', 'Traditional dark yam flour swallow, smooth and delicious.'),
  (103, 'Pounded Yam', 'Swallow', 700, 4.9, 215, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 0, true, 'in_stock', 'Fluffy, premium pounded yam, smooth and dense.'),
  (104, 'Eba (Yellow Garri)', 'Swallow', 400, 4.6, 95, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 0, true, 'in_stock', 'Made from premium pan-fried cassava flakes (Garri).'),
  (105, 'Fufu', 'Swallow', 400, 4.5, 87, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 0, true, 'in_stock', 'Soft and sticky fermented cassava swallow.'),
  (201, 'Egusi Soup', 'Soups', 1200, 4.9, 240, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', 2, true, 'in_stock', 'Rich melon seed soup cooked with spinach, palm oil, and locust beans.'),
  (202, 'Okra Soup', 'Soups', 1000, 4.7, 130, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', 1, true, 'in_stock', 'Fresh slimy okra soup cooked with local herbs and rich stock.'),
  (203, 'Ewedu Soup', 'Soups', 900, 4.8, 175, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', 1, true, 'in_stock', 'Traditional blended jute leaves soup, perfect with Gbegiri.'),
  (204, 'Efo Riro (Vegetable Soup)', 'Soups', 1300, 4.9, 185, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', 3, true, 'in_stock', 'Rich Yoruba spinach vegetable soup prepared with local spices.'),
  (205, 'Bitterleaf Soup', 'Soups', 1200, 4.6, 90, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', 2, true, 'in_stock', 'Traditional Igbo cocoyam and washed bitterleaf soup.'),
  (301, 'Fried Fish', 'Proteins', 1500, 4.8, 125, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 1, true, 'in_stock', 'Deep fried fresh croaker fish portion.'),
  (302, 'Seasoned Beef (2 pcs)', 'Proteins', 800, 4.7, 140, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 2, true, 'in_stock', 'Two large chunks of soft seasoned beef cooked in spicy sauce.'),
  (303, 'Fried Chicken Portion', 'Proteins', 1200, 4.8, 195, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 1, true, 'in_stock', 'Crispy outer crust local chicken piece, seasoned and fried.'),
  (304, 'Grilled Turkey', 'Proteins', 1800, 4.9, 115, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 2, true, 'in_stock', 'Spiced grilled turkey wing/drumstick portion.'),
  (305, 'Moin Moin', 'Proteins', 1200, 4.5, 74, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', 0, true, 'in_stock', 'Steamed savory bean pudding with fish and boiled egg details.'),
  (401, 'Cold Bottled Water', 'Drinks', 300, 4.9, 230, 'https://images.unsplash.com/photo-1544432338-991c76fb7ea8?w=400&h=300&fit=crop', 0, true, 'in_stock', 'Chilled pure premium bottled water.'),
  (402, 'Zobo Drink', 'Drinks', 800, 4.8, 145, 'https://images.unsplash.com/photo-1544432338-991c76fb7ea8?w=400&h=300&fit=crop', 0, true, 'in_stock', 'Crimson tea brewed from hibiscus petals, ginger, and pineapple.'),
  (403, 'Fresh Orange Juice', 'Drinks', 600, 4.7, 95, 'https://images.unsplash.com/photo-1600788148184-eb2a5ad0b15e?w=400&h=300&fit=crop', 0, true, 'in_stock', '100% natural cold pressed sweet oranges.'),
  (404, 'Coca Cola (Can)', 'Drinks', 500, 4.6, 180, 'https://images.unsplash.com/photo-1600788148184-eb2a5ad0b15e?w=400&h=300&fit=crop', 0, true, 'in_stock', 'Chilled carbonated classic soda.'),
  (405, 'Maltina (Bottle)', 'Drinks', 700, 4.8, 110, 'https://images.unsplash.com/photo-1514533450685-4a0f3fa560d8?w=400&h=300&fit=crop', 0, true, 'in_stock', 'Premium rich Nigerian non-alcoholic malt beverage.'),
  (501, 'Jollof Rice Portion', 'Rice', 1500, 4.9, 320, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 2, true, 'in_stock', 'Savory tomato and bell pepper stew infused long grain parboiled rice.'),
  (502, 'Fried Rice Portion', 'Rice', 1500, 4.8, 210, 'https://images.unsplash.com/photo-1555939594-58d7cb561141?w=400&h=300&fit=crop', 1, true, 'in_stock', 'Stir fried rice cooked with fresh sweet green peas, corn, and carrots.'),
  (503, 'White Rice Portion', 'Rice', 1000, 4.5, 115, 'https://images.unsplash.com/photo-1555939594-58d7cb561141?w=400&h=300&fit=crop', 0, true, 'in_stock', 'Plain steamed white rice portion, perfect with soups or stews.'),
  (504, 'Coconut Rice Portion', 'Rice', 1600, 4.7, 90, 'https://images.unsplash.com/photo-1555939594-58d7cb561141?w=400&h=300&fit=crop', 1, true, 'in_stock', 'Parboiled rice cooked in fresh rich coconut milk and light local spices.')
on conflict (id) do nothing;

select setval('public.meals_id_seq', coalesce(max(id), 0) + 1, false) from public.meals;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text not null unique,
  phone text not null default '',
  address text,
  role text not null default 'customer' check (role in ('customer', 'admin', 'rider')),
  vehicle_type text check (vehicle_type in ('motorcycle', 'bicycle', 'car')),
  created_at timestamptz not null default now()
);

create or replace function public.current_app_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.create_customer_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, phone, address, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', ''),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    nullif(new.raw_user_meta_data->>'address', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute procedure public.create_customer_profile();

create table if not exists public.riders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.profiles(id) on delete set null,
  name text not null,
  phone text not null,
  email text not null unique,
  status text not null default 'active' check (status in ('active', 'inactive', 'on_delivery')),
  active_orders integer not null default 0,
  total_deliveries integer not null default 0,
  rating numeric(3, 2) not null default 5,
  vehicle_type text not null default 'motorcycle'
    check (vehicle_type in ('motorcycle', 'bicycle', 'car')),
  joined_date date not null default current_date
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique default ('ZLK-' || upper(encode(gen_random_bytes(16), 'hex'))),
  idempotency_key text unique,
  customer_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) > 0),
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  delivery_fee numeric(12, 2) not null check (delivery_fee >= 0),
  total numeric(12, 2) not null check (total >= 0),
  status text not null default 'pending_payment'
    check (status in (
      'pending_payment', 'payment_under_review', 'payment_confirmed',
      'preparing', 'assigned_to_rider', 'out_for_delivery', 'delivered', 'cancelled'
    )),
  payment_method text not null check (payment_method in ('paystack', 'bank_transfer')),
  proof_url text,
  delivery_address text not null,
  delivery_lat double precision,
  delivery_lng double precision,
  landmark text,
  rider_id uuid references public.riders(id) on delete set null,
  rider_name text,
  cancel_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_customer_id_idx on public.orders (customer_id);
create index if not exists orders_rider_id_idx on public.orders (rider_id);

create table if not exists public.order_status_history (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  changed_by uuid references public.profiles(id) on delete set null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.rider_locations (
  rider_id uuid primary key references public.riders(id) on delete cascade,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  updated_at timestamptz not null default now()
);

create table if not exists public.restaurant_settings (
  id integer primary key default 1 check (id = 1),
  restaurant_name text not null default 'Zeplynk Eats',
  restaurant_lat double precision not null default 10.5105,
  restaurant_lng double precision not null default 7.4165,
  is_accepting_orders boolean not null default true,
  delivery_base_fee numeric(12, 2) not null default 250 check (delivery_base_fee >= 0),
  delivery_per_km numeric(12, 2) not null default 150 check (delivery_per_km >= 0),
  delivery_min_fee numeric(12, 2) not null default 300 check (delivery_min_fee >= 0),
  delivery_max_fee numeric(12, 2) not null default 1500 check (delivery_max_fee >= delivery_min_fee),
  delivery_radius_km numeric(8, 2) not null default 20 check (delivery_radius_km > 0),
  opening_hours jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.restaurant_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.admin_notifications (
  id bigint generated always as identity primary key,
  type text not null,
  message text not null,
  order_id uuid references public.orders(id) on delete cascade,
  customer_name text not null default '',
  total numeric(12, 2) not null default 0,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.meals enable row level security;
alter table public.profiles enable row level security;
alter table public.riders enable row level security;
alter table public.orders enable row level security;
alter table public.order_status_history enable row level security;
alter table public.rider_locations enable row level security;
alter table public.restaurant_settings enable row level security;
alter table public.admin_notifications enable row level security;

drop policy if exists meals_public_read on public.meals;
create policy meals_public_read on public.meals for select using (true);
drop policy if exists meals_admin_write on public.meals;
create policy meals_admin_write on public.meals for all
  using (public.current_app_role() = 'admin')
  with check (public.current_app_role() = 'admin');

drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles for select
  using (id = auth.uid() or public.current_app_role() = 'admin');
drop policy if exists riders_staff_read on public.riders;
create policy riders_staff_read on public.riders for select
  using (public.current_app_role() in ('admin', 'rider'));
drop policy if exists riders_admin_write on public.riders;
create policy riders_admin_write on public.riders for all
  using (public.current_app_role() = 'admin')
  with check (public.current_app_role() = 'admin');

drop policy if exists orders_owner_read on public.orders;
create policy orders_owner_read on public.orders for select
  using (
    customer_id = auth.uid()
    or public.current_app_role() = 'admin'
    or rider_id in (select id from public.riders where user_id = auth.uid())
  );

drop policy if exists order_history_staff_read on public.order_status_history;
create policy order_history_staff_read on public.order_status_history for select
  using (public.current_app_role() in ('admin', 'rider'));

drop policy if exists rider_location_staff_read on public.rider_locations;
create policy rider_location_staff_read on public.rider_locations for select
  using (
    public.current_app_role() = 'admin'
    or rider_id in (select id from public.riders where user_id = auth.uid())
  );

drop policy if exists restaurant_settings_public_read on public.restaurant_settings;
create policy restaurant_settings_public_read on public.restaurant_settings for select using (true);
drop policy if exists restaurant_settings_admin_write on public.restaurant_settings;
create policy restaurant_settings_admin_write on public.restaurant_settings for update
  using (public.current_app_role() = 'admin')
  with check (public.current_app_role() = 'admin');

drop policy if exists admin_notifications_admin_read on public.admin_notifications;
create policy admin_notifications_admin_read on public.admin_notifications for select
  using (public.current_app_role() = 'admin');
drop policy if exists admin_notifications_admin_update on public.admin_notifications;
create policy admin_notifications_admin_update on public.admin_notifications for update
  using (public.current_app_role() = 'admin')
  with check (public.current_app_role() = 'admin');

grant select on public.meals, public.restaurant_settings to anon, authenticated;
grant select on public.profiles to authenticated;
grant select on public.riders, public.orders, public.order_status_history,
  public.rider_locations, public.admin_notifications to authenticated;
grant update on public.restaurant_settings, public.admin_notifications to authenticated;
