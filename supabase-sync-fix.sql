-- Sync local admin edits that never reached Supabase.
-- Local db.json had "Semo" (id 101) marked out of stock; production Supabase
-- still shows it as available because meal edits weren't writing through to
-- Supabase until now.

update public.meals
set available = false,
    stockStatus = 'finished'
where id = 101;
