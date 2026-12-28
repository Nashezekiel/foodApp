# Supabase setup

The application uses Supabase Auth for customer and staff accounts and Supabase
Postgres for menus, orders, delivery settings, rider locations, and admin alerts.
The Express API performs privileged writes with the service-role key; that key
must never be exposed to the browser.

## Configure the project

1. Create a Supabase project and run `supabase-app-schema.sql` in its SQL editor.
2. Copy the project URL, anon/public key, and service-role key into the root
   `.env` file. Use `.env.example` as a key-name reference:

   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are
     read by the server.
   - `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are public client values.
   - Never prefix the service-role key with `VITE_`.

3. Start the app with `pnpm dev`. Customer accounts can sign up through the app.
   Configure the Supabase Auth email-confirmation setting according to the
   restaurant's account policy.
4. Promote the first administrator from the Supabase SQL editor after that
   person signs up:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = lower('admin@example.com');
   ```

5. The schema seeds the 24 distinct built-in menu items when their IDs are not
   already present; manage them from the administrator's Menu page. To add a
   rider, the rider first creates an account with the email they will use to
   sign in; an admin then adds that email under Riders. The server links the
   account and grants the rider role.

## PWA and order behavior

The service worker caches the app shell, built assets, and the public meals
response. Order submission and other API mutations are never queued offline;
customers must be online to place an order. Delivery totals and delivery-area
checks are recalculated on the server from current menu prices and settings.

Applying the SQL schema and configuring valid Supabase credentials are required
before menu, authentication, or order APIs can be used. Payment processing is
not configured by this setup.
