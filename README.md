# MODO

Delivery app for MODO Deliveries, Kitale. Customers request a rider and watch them live on a map. Riders accept jobs and share their location. A dispatcher sees every order and rider on one map and can assign work.

Stack: Next.js 14 (App Router, TypeScript), Supabase (Postgres, Auth, Realtime), Leaflet with OpenStreetMap tiles.

## Set up

1. Create a Supabase project. In the SQL editor, run all of `supabase/schema.sql` once.
2. Copy `.env.example` to `.env.local` and fill in the project URL and the public anon key (Settings, API).
3. Install and run:

```powershell
npm install
npm run dev
```

Open http://localhost:3000.

## Make a rider and a dispatcher

Everyone who signs up is a customer. Sign up the rider and dispatcher accounts in the app first, then promote them in the SQL editor:

```sql
update public.profiles set role = 'rider' where id = (select id from auth.users where email = 'rider@example.com');
update public.profiles set role = 'dispatcher' where id = (select id from auth.users where email = 'jane@example.com');
```

If Supabase email confirmation is on, confirm the address before signing in (or turn confirmation off while testing: Authentication, Providers, Email).

## What works

- Customer: sign up, request a delivery (pickup and drop-off from a Kitale list or by tapping the map), see the estimated fee, track the order live, cancel while it is still new.
- Rider: go online, share location every 5 seconds, accept new requests, mark picked up and delivered.
- Dispatcher: orders table with assign and cancel, live map of active orders and riders, rider list.
- Privacy: a customer only sees their rider's position while that delivery is active (enforced by row level security in `schema.sql`).
- The fee is calculated in the database so customers cannot set their own price.

## Placeholders to settle with Jane

- Fee rates (base KES 100, KES 40 per km, minimum KES 150) are my guesses. Change them in `set_order_fee()` in `schema.sql` and in `lib/fee.ts`.
- Landmark coordinates in `lib/places.ts` are approximate. Check each one on the map.
- Brand colours and logo are a starting point.

## Not built yet

- M-Pesa in-app payment (Daraja STK push). Today the customer pays the rider on delivery.
- SMS or WhatsApp notifications.
- Road routing and arrival time. The map draws a straight line between pickup and drop-off.
- The rider page shares location only while it is open in the phone's browser. For tracking with the screen off, wrap it as an Android app (Capacitor) later.
- Address search. Customers pick from the list or tap the map.
- The free OpenStreetMap tile server is fine for a pilot. Switch to a paid tile provider before real traffic.
- Riders can currently set any status on their own jobs; tighten that in the database before launch.
