-- Supabase SQL for Zeplynk Eats meals

create extension if not exists pgcrypto;

create table if not exists public.meals (
  id bigint primary key,
  name text not null,
  category text not null,
  price numeric not null,
  rating numeric not null default 0,
  reviews bigint not null default 0,
  image text not null,
  spicyLevel bigint not null default 0,
  available boolean not null default true,
  description text not null,
  stockStatus text not null default 'in_stock'
);

alter table public.meals enable row level security;

drop policy if exists "Allow public read access" on public.meals;
create policy "Allow public read access"
on public.meals
for select
using (true);

insert into public.meals (id, name, category, price, rating, reviews, image, spicyLevel, available, description, stockStatus)
values
  (101, 'Semo', 'Swallow', 500, 4.8, 110, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 0, false, 'Fluffy and smooth Semolina swallow, perfectly steamed.', 'finished'),
  (102, 'Amala', 'Swallow', 500, 4.9, 165, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 0, true, 'Traditional dark yam flour swallow, smooth and delicious.', 'in_stock'),
  (103, 'Pounded Yam', 'Swallow', 700, 4.9, 215, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 0, true, 'Fluffy, premium pounded yam, smooth and dense.', 'in_stock'),
  (104, 'Eba (Yellow Garri)', 'Swallow', 400, 4.6, 95, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 0, true, 'Made from premium pan-fried cassava flakes (Garri).', 'in_stock'),
  (105, 'Fufu', 'Swallow', 400, 4.5, 87, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 0, true, 'Soft and sticky fermented cassava swallow.', 'in_stock'),
  (201, 'Egusi Soup', 'Soups', 1200, 4.9, 240, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', 2, true, 'Rich melon seed soup cooked with spinach, palm oil, and locust beans.', 'in_stock'),
  (202, 'Okra Soup', 'Soups', 1000, 4.7, 130, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', 1, true, 'Fresh slimy okra soup cooked with local herbs and rich stock.', 'in_stock'),
  (203, 'Ewedu Soup', 'Soups', 900, 4.8, 175, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', 1, true, 'Traditional blended jute leaves soup, perfect with Gbegiri.', 'in_stock'),
  (204, 'Efo Riro (Vegetable Soup)', 'Soups', 1300, 4.9, 185, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', 3, true, 'Rich Yoruba spinach vegetable soup prepared with local spices.', 'in_stock'),
  (205, 'Bitterleaf Soup', 'Soups', 1200, 4.6, 90, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', 2, true, 'Traditional Igbo cocoyam and washed bitterleaf soup.', 'in_stock'),
  (301, 'Fried Fish', 'Proteins', 1500, 4.8, 125, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 1, true, 'Deep fried fresh croaker fish portion.', 'in_stock'),
  (302, 'Seasoned Beef (2 pcs)', 'Proteins', 800, 4.7, 140, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 2, true, 'Two large chunks of soft seasoned beef cooked in spicy sauce.', 'in_stock'),
  (303, 'Fried Chicken Portion', 'Proteins', 1200, 4.8, 195, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 1, true, 'Crispy outer crust local chicken piece, seasoned and fried.', 'in_stock'),
  (304, 'Grilled Turkey', 'Proteins', 1800, 4.9, 115, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 2, true, 'Spiced grilled turkey wing/drumstick portion.', 'in_stock'),
  (305, 'Moin Moin', 'Proteins', 1200, 4.5, 74, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', 0, true, 'Steamed savory bean pudding with fish and boiled egg details.', 'in_stock'),
  (401, 'Cold Bottled Water', 'Drinks', 300, 4.9, 230, 'https://images.unsplash.com/photo-1544432338-991c76fb7ea8?w=400&h=300&fit=crop', 0, true, 'Chilled pure premium bottled water.', 'in_stock'),
  (402, 'Zobo Drink', 'Drinks', 800, 4.8, 145, 'https://images.unsplash.com/photo-1544432338-991c76fb7ea8?w=400&h=300&fit=crop', 0, true, 'Crimson tea brewed from hibiscus petals, ginger, and pineapple.', 'in_stock'),
  (403, 'Fresh Orange Juice', 'Drinks', 600, 4.7, 95, 'https://images.unsplash.com/photo-1600788148184-eb2a5ad0b15e?w=400&h=300&fit=crop', 0, true, '100% natural cold pressed sweet oranges.', 'in_stock'),
  (404, 'Coca Cola (Can)', 'Drinks', 500, 4.6, 180, 'https://images.unsplash.com/photo-1600788148184-eb2a5ad0b15e?w=400&h=300&fit=crop', 0, true, 'Chilled carbonated classic soda.', 'in_stock'),
  (405, 'Maltina (Bottle)', 'Drinks', 700, 4.8, 110, 'https://images.unsplash.com/photo-1514533450685-4a0f3fa560d8?w=400&h=300&fit=crop', 0, true, 'Premium rich Nigerian non-alcoholic malt beverage.', 'in_stock'),
  (501, 'Jollof Rice Portion', 'Rice', 1500, 4.9, 320, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 2, true, 'Savory tomato and bell pepper stew infused long grain parboiled rice.', 'in_stock'),
  (502, 'Fried Rice Portion', 'Rice', 1500, 4.8, 210, 'https://images.unsplash.com/photo-1555939594-58d7cb561141?w=400&h=300&fit=crop', 1, true, 'Stir fried rice cooked with fresh sweet green peas, corn, and carrots.', 'in_stock'),
  (503, 'White Rice Portion', 'Rice', 1000, 4.5, 115, 'https://images.unsplash.com/photo-1555939594-58d7cb561141?w=400&h=300&fit=crop', 0, true, 'Plain steamed white rice portion, perfect with soups or stews.', 'in_stock'),
  (504, 'Coconut Rice Portion', 'Rice', 1600, 4.7, 90, 'https://images.unsplash.com/photo-1555939594-58d7cb561141?w=400&h=300&fit=crop', 1, true, 'Parboiled rice cooked in fresh rich coconut milk and light local spices.', 'in_stock')

on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  rating = excluded.rating,
  reviews = excluded.reviews,
  image = excluded.image,
  spicyLevel = excluded.spicyLevel,
  available = excluded.available,
  description = excluded.description,
  stockStatus = excluded.stockStatus;
