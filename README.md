# AUTOVAULT

AUTOVAULT is an independent, single-vendor automotive spare parts shop for Greater Accra, Ghana. The local storefront includes thirty illustrated products, a vehicle compatibility search and a directory of 168 part names across eleven vehicle systems. Sample products and prices are fictional.

## Run the local preview

Requirements are Node.js 24 and pnpm 11.25.0. Run these commands from this directory.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://127.0.0.1:3000. With the environment file absent or blank, the catalogue displays sample products and account access displays a setup notice. The app binds to loopback by default and rejects external Supabase URLs.

The public preview supports /directory, /vehicles, /requests and the cart. With the local database connected, customers can submit requests and delivery enquiries. Owners can add supplier products individually, publish a product photo and record which vehicles it fits. Shop staff can record cash counter sales and hand over pickup orders.

## Run the local database and accounts

1. Use a working local Docker engine and Supabase CLI 3.4.0. Run `pnpm dlx supabase@3.4.0 start` and `pnpm dlx supabase@3.4.0 status` from this directory. The stack applies the migration and fictional seed on first startup.
2. Copy `.env.example` to `.env.local`. Set the two variables to the local API URL and the publishable key shown by `status`. A legacy local anon key can also be used. Keep secret and service-role keys out of the application.
3. Restart `pnpm dev` and use the exact loopback URL above. Register a fictional account at `/account`. Use the local email inbox URL shown by `status` to confirm the address, then verify sign-in and sign-out.
4. Verify a customer cannot see the staff inventory at `/staff`. In the local Studio SQL editor, grant a role to a confirmed test account using its verified UUID. Refresh the signed-in account to check access, then remove its membership to verify that access is revoked on the next request.

```sql
insert into public.staff_memberships (user_id, role)
values ('REPLACE-WITH-A-VERIFIED-AUTH-USER-UUID', 'owner')
on conflict (user_id) do update set role = excluded.role;
```

Keep role assignment in trusted local administration. Use `staff` for shop staff and `rider` for the rider. Removing a row restores customer access. No default privileged credentials are checked in.

## Verify the application

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Vitest covers catalogue and role logic. It also runs the migration and seed in embedded PostgreSQL with stand-ins for Supabase Auth roles and user identity. Playwright checks the sample storefront and signed-out access on desktop and mobile Chromium. The real Supabase email and session flow requires the local stack steps above. GitHub Actions runs the same automated checks when the repository is pushed to GitHub.

## Layout

- `src/app` holds routes and page layouts.
- `src/features/catalog` holds catalogue queries, filtering and price formatting.
- `src/features/auth` holds account actions, verified sessions and access rules.
- `src/lib/supabase` holds local configuration and cookie-aware clients.
- `src/components/ui` holds reusable shadcn/ui-style components.
- `supabase/migrations` holds versioned schema and row-level permissions.
- `supabase/seed.sql` adds fictional products and stock to a fresh local stack.

The public catalogue sees active products. Only the owner and staff can see draft products and shared stock. Membership reads are limited to the signed-in user's own row. The owner can create, edit and publish products. Owners can receive or adjust stock, export balances, review sales and maintain supplier-backed compatibility records. Role assignments use trusted local administration.

See [Phase 1 roadmap](docs/phase-1.md) for scope, open decisions and the next milestones.

The supplied [master development brief](docs/master-brief.md) records the full nine-phase scope.
