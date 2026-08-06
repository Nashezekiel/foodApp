-- Diagnostic: insert one obviously-fake meal to confirm the live site
-- is actually reading from Supabase (not the hardcoded server fallback).
-- Once confirmed, delete it with:
--   delete from public.meals where id = 999;

insert into public.meals (id, name, category, price, rating, reviews, image, spicyLevel, available, description, stockStatus)
values (
  999,
  'TEST DUMMY MEAL',
  'Extras',
  1,
  5,
  1,
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
  0,
  true,
  'If you can see this on the live site, Supabase reads are working.',
  'in_stock'
)
on conflict (id) do update set
  name = excluded.name,
  available = excluded.available,
  stockStatus = excluded.stockStatus;
