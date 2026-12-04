# AUTOVAULT Phase 1 and delivery plan

Target one Greater Accra shop, 100–500 products, 1–3 staff and one rider. Keep the starting development budget under GH₵1,000 and target a three-month launch. The timeline depends on stock digitisation, shop testing and the cost of operating equipment and services. Local development and testing are the approved scope.

| Target | Deliverables |
| --- | --- |
| Month 1 | Verify the account and permission flows against local Supabase. Digitise paper stock records and confirm SKUs, variants, new or used condition, OEM or aftermarket, fitment, photos, warranty and opening counts. Add validated imports, catalogue details and staff catalogue management. |
| Month 2 | Build online orders and POS against the same stock ledger. Reserve and commit stock in transactions with retry-safe identifiers. Add shop pickup and cash collection. Test Paystack Mobile Money and cards in test mode, including server-side verification and duplicate webhook handling. Test local receipt printing, a retryable print queue and manual reprints on the shop hardware. |
| Month 3 | Pilot Greater Accra delivery slots, one-rider capacity, dispatch status, heavy-item exceptions and distance-based fees. Verify cash-on-delivery confirmation and deposit rules. Reconcile inventory, payments, orders and receipts. Train staff and run test orders, pickup and deliveries before seeking launch approval. |

## Shared business rules

The inventory table has one balance per SKU and location, with existing stock assigned to the main shop. Before online checkout and POS share stock, add a stock-movement ledger and one transactional entry point for reservations, checkout, POS and releases. Offline POS will need an explicit allocation per device and retry-safe reconciliation before it can sell stock safely. The same business rules and permission checks can serve future Android and iPhone clients through a versioned API.

The rider role is reserved for access to assigned deliveries. It currently has no access to internal stock. Add delivery ownership policies before exposing customer addresses or phone numbers to any rider workflow. Approved mechanic accounts, refunds and warranty handling remain open.

## Inputs and decisions still needed

- Local Docker availability, the local Supabase API URL and publishable key generated at startup, and fictional owner, staff and rider accounts for end-to-end tests.
- Confirm whether photographs must be required for part requests. The master brief calls them required in the business summary and optional in the request form specification.
- Shop address, opening hours, delivery radius, fee calculation, slots and capacity, oversized-item handling and cash-on-delivery deposit rules.
- Supplier stock is available offline. The owner deferred intake. Product photos and verified fitment can be entered individually. Warranty and returns terms are still undecided.
- Printer model, connection method, paper width and the shop computer's operating system.
- Paystack test credentials later, once checkout is ready. Live payment keys, public hosting, business registration and any spending require separate approval.

No hosting, paid services, payment configuration or external release is included in this phase.


## Official development phases

The master brief defines nine phases. The month-by-month schedule above groups the work into three calendar targets.

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Project foundation and brand integration | Local storefront and database checks pass. Full Supabase authentication verification is pending because the local container engine is unavailable. |
| 2 | Storefront | Product pages, part-number search, category, brand and condition filters and price sorting are available locally. Thirty fictional products span seventeen catalogue categories, with illustrative photos in preview mode. The vehicle search uses owner-verified fitment records. The parts directory leads into requests for unlisted vehicles and parts. Real supplier stock, photos and compatibility data await shop intake. |
| 3 | Inventory and administration | Stock balances are scoped to shop locations and the protected inventory shows the balance, location and shelf. A dedicated owner-only product editor supports creation, editing and publication. Owner receipts and corrections update available stock with an audit trail. Owners can configure main-shop reorder levels. Staff see alerts based on available units after reservations. Bulk import and additional staff roles are pending. |
| 4 | Commerce | A guest cart is available locally with prices read from the catalogue. Signed-in pickup reservations, cancellation, staff collection and printable pickup documents are implemented. Account-synced carts, guest checkout, Paystack, delivery COD and tax invoices are pending. |
| 5 | Physical shop operations | Staff can record online cash counter sales, deduct shared stock and print a browser receipt. Owners can review daily sales. Offline allocations, reconciliation, shifts, electronic POS and the 80 mm hardware integration remain pending. |
| 6 | Delivery | Customers can request delivery quotes. Staff use a measured road distance and confirmed owner rates to quote the fee. Scheduled slots, rider assignments and cash reconciliation are pending. |
| 7 | Customer benefits | Customers can request unlisted parts with vehicle information and an optional photo. Staff manage request status. Mechanic pricing, loyalty, warranties and returns are pending. |
| 8 | Production preparation | The home-screen manifest, icons and offline parts directory are in place. Offline browsing queues no transactions. Operational acceptance, security and recovery checks, and a controlled pilot are pending. |
| 9 | Future expansion | Native apps, suppliers, multiple shops and nationwide distribution are planned after launch. |

## Delivery decisions

The owner confirmed that delivery charges should depend on distance. Use road kilometres for pricing. The shop address, delivery rates, operating hours and receipt printer model are undecided. Keep automatic delivery quotes disabled until the address and pricing rules are confirmed.

## Brand assets

The files in `public/brand` are cropped from the approved brand board. The storefront uses the horizontal logo and the dark monochrome footer artwork. The 16px and 32px favicons use the AV mark. The stacked, emblem, mobile and light monochrome variants are available for future screens and documents. Use the light monochrome version for the receipt and invoice layout and verify legibility on the selected printer. Headings use Space Grotesk, body text uses Inter, and the fonts are bundled locally.

Signed-in local Supabase users can reserve main-shop stock, view orders and cancel before collection. Staff can confirm handover after receiving payment. Full-stack account testing, guest checkout, timed holds, full financial reconciliation and delivery scheduling are pending.
