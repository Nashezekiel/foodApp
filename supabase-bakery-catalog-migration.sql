-- Run once after supabase-app-schema.sql on installations that already contain
-- the original restaurant catalog. Existing order items keep their snapshots.

insert into public.meals (
  id, name, category, price, rating, reviews, image, spicy_level,
  available, stock_status, stock_quantity, description, updated_at
)
values
  (101, 'Soft White Loaf', 'Breads', 2200, 0, 0, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A soft everyday loaf with a tender crumb, ready for breakfast or a quick sandwich.', now()),
  (102, 'Agege Bread', 'Breads', 1800, 0, 0, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A pillowy, slightly sweet loaf inspired by a much-loved Nigerian bread classic.', now()),
  (103, 'Whole Wheat Loaf', 'Breads', 2500, 0, 0, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A hearty sliced loaf with a warm, nutty flavour.', now()),
  (104, 'Coconut Bread', 'Breads', 2200, 0, 0, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A fragrant, gently sweet loaf with a hint of coconut.', now()),
  (105, 'Brioche Loaf', 'Breads', 3000, 0, 0, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A rich, buttery loaf with a soft golden crumb.', now()),
  (201, 'Butter Croissant', 'Pastries', 1500, 0, 0, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A flaky, golden pastry with delicate buttery layers.', now()),
  (202, 'Chocolate Croissant', 'Pastries', 1800, 0, 0, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A crisp, layered croissant filled with chocolate.', now()),
  (203, 'Classic Meat Pie', 'Pastries', 1200, 0, 0, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A golden pastry filled with a savoury, well-seasoned filling.', now()),
  (204, 'Chicken Pie', 'Pastries', 1400, 0, 0, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A flaky hand pie with a comforting chicken filling.', now()),
  (205, 'Sausage Roll', 'Pastries', 1000, 0, 0, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A savoury sausage wrapped in crisp, golden pastry.', now()),
  (301, 'Vanilla Cupcake', 'Cakes & Treats', 1000, 0, 0, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A light vanilla cupcake with a smooth buttercream topping.', now()),
  (302, 'Chocolate Cupcake', 'Cakes & Treats', 1200, 0, 0, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A soft chocolate cupcake finished with a rich chocolate topping.', now()),
  (303, 'Fudge Brownie', 'Cakes & Treats', 1400, 0, 0, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A dense, chocolatey brownie with a fudgy centre.', now()),
  (304, 'Banana Bread Slice', 'Cakes & Treats', 1100, 0, 0, 'https://images.unsplash.com/photo-1608198093002-ad4e0054841a?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A tender slice of banana bread with a gently sweet flavour.', now()),
  (305, 'Mini Vanilla Cake', 'Cakes & Treats', 4500, 0, 0, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A small vanilla cake for sharing or a simple celebration.', now()),
  (401, 'Bottled Water', 'Drinks', 500, 0, 0, 'https://images.unsplash.com/photo-1544432338-991c76fb7ea8?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'Chilled bottled water to enjoy alongside your bake.', now()),
  (402, 'Fresh Orange Juice', 'Drinks', 1500, 0, 0, 'https://images.unsplash.com/photo-1600788148184-eb2a5ad0b15e?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A bright, citrusy drink served chilled.', now()),
  (403, 'Iced Coffee', 'Drinks', 1800, 0, 0, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A cool coffee drink that pairs well with a sweet treat.', now()),
  (404, 'Hot Chocolate', 'Drinks', 1600, 0, 0, 'https://images.unsplash.com/photo-1542990253-0b8be5b0bfb7?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A cosy cup of chocolate for a slow, sweet moment.', now()),
  (405, 'Vanilla Milkshake', 'Drinks', 2200, 0, 0, 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A creamy vanilla drink, served cold.', now()),
  (501, 'Morning Treat Box', 'Bakery Boxes', 8500, 0, 0, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A ready-made breakfast assortment of pastries and sweet bites.', now()),
  (502, 'Pastry Mix Box', 'Bakery Boxes', 7500, 0, 0, 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A shareable selection of assorted bakery pastries.', now()),
  (503, 'Bread & Spread Box', 'Bakery Boxes', 6500, 0, 0, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A simple sharing box built around fresh bread and accompaniments.', now()),
  (504, 'Celebration Box', 'Bakery Boxes', 12000, 0, 0, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900&h=700&fit=crop', 0, true, 'in_stock', null, 'A celebratory assortment of small cakes and sweet treats.', now())
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  rating = excluded.rating,
  reviews = excluded.reviews,
  image = excluded.image,
  spicy_level = excluded.spicy_level,
  available = excluded.available,
  stock_status = excluded.stock_status,
  stock_quantity = excluded.stock_quantity,
  description = excluded.description,
  updated_at = excluded.updated_at;

update public.restaurant_settings
set restaurant_name = 'Joaquin Bakery'
where id = 1 and restaurant_name = 'Zeplynk Eats';

select setval('public.meals_id_seq', coalesce(max(id), 0) + 1, false) from public.meals;
