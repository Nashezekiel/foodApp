# Supabase setup

The application uses Supabase Auth for customer and staff accounts and Supabase
Postgres for menus, orders, delivery settings, rider locations, and admin alerts.
The Express API performs privileged writes with the service-role key; that key
must never be exposed to the browser.

## Configure the project

1. Create a Supabase project and run `supabase-app-schema.sql` in its SQL editor.
   This creates the application tables and seeds 24 starter bakery products.
   Existing installations should also run `supabase-bakery-catalog-migration.sql`
   once after the schema to replace the original built-in restaurant products.
   Existing installations must also run `supabase-unpaid-orders-migration.sql`
   once to enable the bakery's unpaid order-confirmation workflow.
   Do not use the older meals-only `supabase-meals.sql` as the application schema.
2. Copy the project URL, anon/public key, and service-role key into the root
   `.env` file. Use `.env.example` as a key-name reference:

   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are
     read by the server.
   - `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are public client values.
   - Never prefix the service-role key with `VITE_`.

3. Start the app with `pnpm dev`. Customer accounts can sign up through the app.
   Configure the Supabase Auth email-confirmation setting according to the
   bakery's account policy.
4. Promote the first administrator from the Supabase SQL editor after that
   person signs up:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = lower('admin@example.com');
   ```

5. The bakery catalog is stored in Supabase; environment variables connect the
   app to that database but do not create menu rows. The migration updates only
   the 24 reserved starter-product IDs, preserves unrelated catalog rows and
   existing order snapshots, and changes the default business name. Starter
   prices and remote product images are examples: review prices, availability,
   box contents, and photos from the administrator's Menu page before launch.
   For an existing project that has no menu rows, run the schema first and then
   the migration. If the live catalog cannot be reached or has no available
   products, the storefront shows a clearly marked sample catalog for preview;
   sample items cannot be ordered. This preview does not replace the database
   setup. Local and deployed apps will show the same catalog when both point to
   this Supabase project. To add a
   rider, the rider first creates an account with the email they will use to
   sign in; an admin then adds that email under Riders. The server links the
   account and grants the rider role.

## PWA and order behavior

The service worker caches the app shell, built assets, and the public meals
response. Order submission and other API mutations are never queued offline;
customers must be online to place an order. Delivery totals and delivery-area
checks are recalculated on the server from current menu prices and settings.

Applying the SQL schema and configuring valid Supabase credentials are required
before menu, authentication, or order APIs can be used. Adding or changing
environment variables requires a new Vercel deployment; applying the catalog
SQL updates Supabase immediately and does not require a frontend redeploy.
Payment processing is not configured by this setup.
Customers place orders without online payment; staff confirm each order in the
admin Orders page. For existing Supabase projects, apply the unpaid-orders
migration before accepting orders. Existing payment records remain available
for history but the checkout no longer offers payment options.
