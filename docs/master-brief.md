# AUTOVAULT — MASTER PRODUCTION DEVELOPMENT PROMPT

## 1. Your role and mission

Act as an experienced senior software engineer, full-stack developer, UI/UX designer, database architect, cybersecurity specialist, QA engineer and DevOps engineer.

Build a complete, premium, secure and commercially functional automobile spare parts e-commerce and retail management platform called **AUTOVAULT**.

This is a real business platform intended for commercial operations in Ghana. It is not a demonstration website, portfolio project or temporary prototype.

Use all relevant installed development skills, including frontend design, anti-slop design, UI/UX, Playwright, Supabase, security auditing, performance optimization and code review.

Inspect available skills before beginning. Use trusted tools and do not install unnecessary dependencies.

## 2. Brand identity

**Business name:** AUTOVAULT

**Industry:** Automobile spare parts retail and distribution.

**Tagline:** Your trusted source for parts.

**Brand personality:**

- Premium.
- Professional.
- Reliable.
- Industrial.
- Modern.
- Internationally appealing.
- Customer-focused.

### Official colour palette

- Primary black: #101010
- Brand orange: #FF6B00
- White: #FFFFFF
- Charcoal: #1C1C1E
- Light grey: #F4F4F5
- Neutral grey: #71717A

### Typography

- Headings: Space Grotesk.
- Body text: Inter.
- Icons: Lucide.

Use the approved AUTOVAULT logo assets supplied by the business owner.

Prepare appropriate logo variations for:

- Website navigation.
- Website footer.
- Mobile application.
- Favicon.
- Admin dashboard.
- Printed receipts.
- Digital invoices.
- Light backgrounds.
- Dark backgrounds.
- Black-and-white printing.

Do not redesign the approved logo without permission.

Remove any registered trademark symbol until trademark registration has been confirmed.

## 3. Business requirements

AUTOVAULT will operate as a single-vendor automobile spare parts retailer.

Unlike a marketplace, external sellers and dealers cannot independently register and sell products.

All products are managed and stocked by AUTOVAULT.

Initial business requirements:

- Country: Ghana.
- Initial delivery coverage: Greater Accra.
- Physical shops: One initially.
- Exact shop location: To be confirmed.
- Initial catalogue: 100–500 products.
- Employees: One to three.
- Delivery riders: One initially.
- Product condition: New and used.
- Product classifications: OEM and aftermarket.
- Customers: Individuals, vehicle owners and mechanics.
- Pricing: Fixed prices without negotiation.
- Delivery: Scheduled delivery.
- Delivery charges: Distance-based.
- Shop pickup: Available.
- Stock management: Manual entry and automatic sales deductions.
- Current stock records: Paper records.
- Customer accounts: Registered accounts and guest checkout.
- Payments: Mobile Money, debit cards, credit cards and cash on delivery.
- COD verification: Phone confirmation.
- COD deposits: Based on configurable order values.
- Mechanics: Special pricing and loyalty rewards.
- Warranties: Different for individual products.
- Unavailable products: Remain visible with a request-a-part option.
- Customer photo uploads: Required for part requests.
- Installation services: Not included.
- Physical shop POS: Required.
- Limited offline POS: Required.
- Automatic receipt printing: Required.
- Digital receipts and invoices: Required.
- Supplier management: Future expansion.
- Native Android and iOS applications: Future development phase.

Initial development budget: Under GH₵1,000.

Target initial launch: Within three months, subject to successful testing and operational readiness.

## 4. Technology stack

Use a cost-effective, scalable and maintainable architecture.

### Frontend

- Next.js with App Router.
- React.
- TypeScript with strict type checking.
- Tailwind CSS.
- shadcn/ui.
- Lucide icons.
- Motion for restrained animations.
- TanStack Query where appropriate.
- Zustand for suitable local state.

### Backend and database

- Next.js server-side application services.
- Supabase.
- PostgreSQL.
- Supabase Authentication.
- Supabase Storage.
- Supabase Realtime.
- PostgreSQL full-text search.
- Zod validation.
- Version-controlled database migrations.

### Business integrations

- Paystack for Ghanaian electronic payments.
- Google Maps Platform or an approved affordable mapping provider.
- Dexie.js and IndexedDB for offline POS.
- ESC/POS-compatible local printing agent.
- React PDF for invoices.
- Resend or another approved notification provider.

### Development and infrastructure

- pnpm.
- Git and GitHub.
- GitHub Actions.
- Vitest.
- Playwright.
- Sentry or equivalent monitoring.
- Commercially permitted hosting.
- Progressive Web App support.

Prepare reusable business logic and API contracts for future React Native and Expo applications.

Do not introduce expensive microservices, unnecessary servers or paid infrastructure without approval.

## 5. Project structure

Maintain a clean modular architecture.

Organize the application into:

- Customer storefront.
- Customer account.
- Administration.
- Point of sale.
- Rider portal.
- Authentication.
- Product catalogue.
- Inventory.
- Orders.
- Payments.
- Deliveries.
- Printing.
- Invoices.
- Mechanic membership.
- Loyalty.
- Part requests.
- Reporting.
- Security.
- Shared components.
- Database migrations.
- Automated tests.
- Documentation.

Keep business logic separate from visual components.

Avoid duplicated logic, oversized files, unnecessary abstractions and hardcoded business settings.

## 6. UI/UX design requirements

Create an outstanding website that looks like a professionally designed international automotive retailer.

Do not produce a generic AI-generated website.

Use the available frontend design, taste, anti-slop and UI/UX skills where applicable.

### Design principles

- Premium automotive visual identity.
- Black, orange and white branding.
- Strong visual hierarchy.
- Professional typography.
- Consistent spacing.
- High-quality product photography.
- Responsive layouts.
- Excellent mobile experience.
- Clear navigation.
- Functional animations.
- Accessible colour contrast.
- Fast loading.
- Professional loading states.
- Meaningful empty states.
- Clear error messages.

Avoid:

- Excessive gradients.
- Excessive glassmorphism.
- Unnecessary animations.
- Generic hero sections.
- Oversized typography.
- Excessively rounded components.
- Repetitive card layouts.
- Random colours.
- Fake customer testimonials.
- Fake business statistics.
- Fake trust badges.
- Unnecessary decorative elements.

The customer storefront should use predominantly light surfaces with strong black and orange branding.

The admin dashboard should support both light and dark modes.

Design the experience for desktop, tablet and mobile devices.

## 7. Customer homepage

Create a premium homepage containing:

- Professional announcement bar.
- AUTOVAULT logo.
- Main navigation.
- Prominent spare parts search.
- Customer account access.
- Shopping cart.
- Product categories.
- Automotive hero section.
- Featured products.
- Popular spare parts.
- New arrivals.
- Shop-by-brand section.
- Shop-by-category section.
- Mechanic membership promotion.
- Request-a-part section.
- Delivery information.
- Payment information.
- Customer support.
- Professional footer.

Search should be one of the most prominent features.

Customers should be able to find a spare part quickly without navigating through unnecessary pages.

Only display genuine business information and approved marketing claims.

## 8. Product catalogue

Support all major automobile spare parts categories, including:

- Engine components.
- Drive belts.
- Brake systems.
- Batteries.
- Tyres and wheels.
- Suspension systems.
- Steering systems.
- Electrical components.
- Filters.
- Lighting.
- Transmission systems.
- Cooling systems.
- Fuel systems.
- Exhaust systems.
- Body parts.
- Interior accessories.
- Exterior accessories.
- Engine oils and lubricants.
- Other automobile components.

Allow administrators to create additional categories and subcategories.

Implement search by:

- Product name.
- Manufacturer part number.
- SKU.
- Brand.
- Category.
- Relevant product specifications.

Implement filters for:

- Price.
- Brand.
- Category.
- Condition.
- OEM or aftermarket.
- Availability.
- Applicable product attributes.

Do not invent vehicle compatibility information.

Store verified vehicle applicability data when available.

## 9. Product details page

Each product page must support:

- Multiple product photographs.
- Product name.
- Brand.
- Manufacturer part number.
- SKU.
- Selling price.
- Approved mechanic price.
- Product condition.
- OEM or aftermarket classification.
- Stock availability.
- Size.
- Colour.
- Quantity selection.
- Product variants.
- Technical specifications.
- Product description.
- Warranty.
- Delivery information.
- Add-to-cart functionality.
- Buy-now functionality.
- Related products.
- Request-a-part functionality when unavailable.

Product attributes must change according to the product category.

For example, a drive belt requires length, rib count and part number, while a battery requires voltage, capacity and terminal information.

Used spare parts must support actual photographs, condition descriptions and known defects.

## 10. Product and inventory management

Build a complete inventory management system connected to both online and physical shop sales.

Administrators must be able to:

- Create products.
- Edit products.
- Archive products.
- Publish and unpublish products.
- Upload photographs.
- Create variants.
- Enter cost prices.
- Set selling prices.
- Set mechanic prices.
- Enter physical quantities.
- Configure low-stock thresholds.
- Assign storage locations.
- Adjust stock.
- Record damaged products.
- Record returned products.
- Review stock movement history.
- Import products using CSV.
- Export inventory records.

Support warehouse-aware inventory from the beginning, even though the business initially has one shop.

### Inventory rules

- Never permit negative stock.
- Prevent simultaneous customers from purchasing the same final item.
- Use atomic database transactions.
- Reserve stock during eligible checkout operations.
- Release expired reservations.
- Handle delayed payments safely.
- Prevent duplicate stock deductions.
- Update online availability after physical shop sales.
- Keep complete stock movement records.
- Record the responsible employee and reason for every adjustment.

Out-of-stock products must remain visible but cannot be purchased.

Provide a request-a-part option instead.

## 11. Shopping cart

Build a fully functional shopping cart.

Support:

- Adding products.
- Removing products.
- Changing quantities.
- Product variants.
- Product specifications.
- Stock validation.
- Mechanic discounts.
- Order subtotal.
- Delivery estimation.
- Applicable taxes.
- Final total.
- Guest shopping.
- Persistent customer carts.

Validate all prices and stock on the server.

Never trust prices or discounts submitted by the browser.

## 12. Checkout

Create a professional Ghana-focused checkout.

Collect:

- Full name.
- Phone number.
- Email address when applicable.
- Region.
- Town or neighbourhood.
- Street address.
- GhanaPost GPS address where available.
- Nearby landmark.
- Map location.
- Delivery instructions.
- Delivery date.
- Available delivery time slot.

Support both delivery and shop pickup.

Customers should see the exact products, specifications, quantities, prices and delivery charges before confirming their order.

### Example checkout

Product: Continental Drive Belt.

Part number: 6PK2260.

Quantity: 1.

The order must preserve the exact selected product specifications and display them in the customer invoice, admin dashboard and internal printed order slip.

Do not use example prices or products as real production inventory.

## 13. Payment integration

Integrate Paystack using its official documentation and supported Ghanaian payment methods.

Support:

- Mobile Money.
- Debit cards.
- Credit cards.
- Cash on delivery.
- Payment at the shop for pickup orders.

Implement:

- Server-side payment initialization.
- Secure hosted payment interfaces.
- Payment verification.
- Webhook signature verification.
- Unique payment references.
- Idempotency.
- Failed payment handling.
- Delayed payment handling.
- Duplicate webhook prevention.
- Refund tracking.
- Payment reconciliation.

Never store raw card details or Mobile Money PINs.

Never mark an order as paid based solely on a browser redirect.

Keep payment status separate from order and delivery status.

Use test payment credentials during development.

Do not activate live payments without explicit approval and an appropriately authorized business merchant account.

## 14. Cash-on-delivery management

COD orders must require phone confirmation.

Provide a configurable policy based on order value.

Management must be able to determine:

- Which orders require deposits.
- Required deposit amounts.
- Maximum COD order value.
- Orders requiring manager approval.
- Cancellation rules.
- Deposit refund policies.

Track:

- Total order value.
- Deposit received.
- Outstanding balance.
- Cash collected by the rider.
- Cash handed over to the business.
- Reconciliation status.

Never mark unpaid COD orders as fully paid.

## 15. Order management

Create a real-time order management system.

Order statuses should include:

- Pending.
- Awaiting payment.
- Awaiting phone confirmation.
- Confirmed.
- Preparing.
- Ready for dispatch.
- Assigned to rider.
- Out for delivery.
- Delivered.
- Cancelled.
- Returned.

Maintain separate payment and fulfillment states.

Every order must contain:

- Unique order number.
- Customer information.
- Ordered products.
- Exact product specifications.
- Quantities.
- Prices.
- Discounts.
- Delivery information.
- Payment information.
- Order history.
- Internal notes.
- Assigned employees.
- Assigned rider.
- Relevant invoice and receipt records.

Provide real-time incoming order notifications.

Implement audible notifications only after appropriate browser permission or user interaction.

## 16. Automatic receipt printing

This is a critical AUTOVAULT business feature.

When an order is confirmed, the physical shop must receive the order details and automatically generate an internal fulfillment slip.

Implement a secure local printing integration for an appropriate 80mm ESC/POS thermal printer.

Do not assume ordinary browsers can silently print without a suitable local integration.

The internal order slip must contain:

- AUTOVAULT branding.
- Order number.
- Order date and time.
- Customer name.
- Phone number.
- Product name.
- Brand.
- Part number.
- SKU.
- Size.
- Colour.
- Condition.
- Quantity.
- Storage location.
- Delivery address.
- GhanaPost GPS address.
- Delivery date.
- Delivery time slot.
- Payment status.
- Amount paid.
- Outstanding balance.
- Delivery fee.
- Total amount.
- Special instructions.

Implement:

- Automatic printing.
- Manual printing.
- Authorized reprinting.
- Printer configuration.
- Persistent print queues.
- Print job history.
- Printer connectivity status.
- Failed print handling.
- Duplicate job prevention.

If a print result is uncertain, request staff confirmation before retrying.

The printer model has not yet been selected. Provide a hardware compatibility checklist and do not claim hardware integration is complete until tested on the actual printer.

## 17. Digital invoices and receipts

Generate professional downloadable PDF documents.

Support:

- Customer invoices.
- Payment receipts.
- Internal fulfillment slips.
- POS receipts.
- Refund records.
- Credit notes where applicable.

Use unique document numbers.

Preserve historical product names, prices, quantities and customer billing information.

Do not change historical invoices when current product prices change.

Do not expose internal cost prices on customer documents.

Configure tax information according to the business's confirmed legal and tax obligations.

## 18. Physical shop POS

Build a professional point-of-sale interface optimized for fast physical shop transactions.

Features:

- Quick product search.
- SKU and barcode search.
- Product selection.
- Quantity adjustments.
- Shopping cart.
- Customer selection.
- Authorized discounts.
- Cash payments.
- Verified electronic payments.
- Receipt printing.
- Digital receipts.
- Returns.
- Cash register management.
- Staff shifts.
- Daily sales reports.
- Inventory synchronization.

The POS must use the same central inventory as the online store.

Cashiers should only access information necessary for their responsibilities.

## 19. Offline POS

Implement controlled offline functionality using IndexedDB and Dexie.js.

When internet connectivity is unavailable, authorized staff should be able to:

- Access previously cached product information.
- Search available offline products.
- Record permitted cash sales.
- Generate local receipts.
- Queue transactions for synchronization.

Allocate a controlled amount of stock to each authorized offline terminal before disconnection.

Offline sales must not exceed the allocated quantity.

Prevent online customers from purchasing stock allocated exclusively to offline terminals.

Implement unique transaction identifiers and safe synchronization.

Prevent duplicate transactions during reconnection.

Provide conflict resolution and manager review.

Do not mark unverified electronic payments as successful.

Do not claim offline POS works until real disconnection and reconnection tests have passed.

## 20. Delivery management

AUTOVAULT will initially operate with one rider in Greater Accra.

Implement distance-based delivery pricing.

Provide configurable settings for:

- Shop location.
- Base delivery fee.
- Price per kilometre.
- Minimum delivery fee.
- Maximum delivery distance.
- Delivery zones.
- Operating hours.
- Available delivery dates.
- Delivery time slots.
- Rider capacity.
- Heavy-product restrictions.

Use actual road distance where available.

Do not fabricate distances or delivery estimates.

Prevent customers from booking unavailable delivery slots.

Provide a manual quotation process when distance calculation fails.

Large products such as engines, gearboxes and body panels must support separate transport arrangements.

Do not enable automatic distance-based quotations until the physical shop location and pricing rules are confirmed.

## 21. Rider portal

Create a mobile-first rider interface.

The rider must be able to:

- Sign in securely.
- View assigned deliveries.
- View delivery addresses.
- Access navigation.
- Contact customers.
- Confirm order collection.
- Update delivery status.
- Record COD collections.
- Confirm completed deliveries.
- Report unsuccessful deliveries.
- View assigned delivery history.

Riders must only access deliveries assigned to them.

Do not track riders outside authorized working periods.

## 22. Mechanic membership

Allow mechanics to apply for professional customer accounts.

Management must approve mechanic applications.

Support:

- Verified mechanic profiles.
- Special product prices.
- Category-based discounts.
- Configurable membership tiers.
- Loyalty points.
- Purchase history.
- Rewards.
- Promotional offers.

Prevent unauthorized access to mechanic pricing.

Prevent unintended below-cost sales.

Award loyalty points only for eligible completed purchases.

Reverse applicable points when orders are refunded.

## 23. Request-a-part system

Allow customers to request products that are unavailable or not listed.

Collect:

- Customer name.
- Phone number.
- Vehicle manufacturer.
- Vehicle model.
- Manufacturing year.
- Part name.
- Part number.
- Description.
- Optional photographs.

Validate uploaded file types and sizes.

Store photographs securely.

Provide an administrative request management system.

Request statuses:

- Pending.
- Under review.
- Available.
- Quoted.
- Completed.
- Closed.

Do not automatically promise that requested products can be supplied.

## 24. Admin dashboard

Build a comprehensive AUTOVAULT management dashboard.

Include:

- Business overview.
- Live orders.
- Product management.
- Categories.
- Brands.
- Inventory.
- Stock movements.
- Low-stock alerts.
- POS.
- Customers.
- Mechanics.
- Loyalty.
- Payments.
- COD deposits.
- Refunds.
- Invoices.
- Delivery management.
- Rider management.
- Product requests.
- Returns.
- Warranties.
- Expenses.
- Financial reports.
- Printer management.
- Employee management.
- Audit logs.
- Security settings.
- Business settings.

The dashboard must display actual information calculated from database records.

Do not use fabricated statistics.

Provide meaningful empty states for a new business.

## 25. Staff roles and permissions

Support:

- Owner.
- Administrator.
- Cashier.
- Inventory manager.
- Order attendant.
- Delivery manager.
- Rider.
- Accountant.
- Customer.
- Verified mechanic.

Allow one employee to hold multiple approved responsibilities because the business initially has only one to three employees.

Enforce permissions on the backend, not merely by hiding interface elements.

Maintain administrative audit logs.

Protect sensitive financial information.

## 26. Database architecture

Design a properly structured PostgreSQL database covering:

- Profiles.
- Roles.
- Permissions.
- Customers.
- Addresses.
- Mechanic profiles.
- Membership tiers.
- Products.
- Categories.
- Brands.
- Product variants.
- Product attributes.
- Product photographs.
- Warehouses.
- Storage locations.
- Inventory.
- Stock movements.
- Stock reservations.
- Offline stock allocations.
- Carts.
- Cart items.
- Orders.
- Order items.
- Order events.
- Payments.
- Payment events.
- Deposits.
- Refunds.
- Invoices.
- Invoice items.
- Deliveries.
- Delivery slots.
- Riders.
- Rider assignments.
- Cash collections.
- POS transactions.
- Registers.
- Staff shifts.
- Synchronization transactions.
- Printers.
- Print jobs.
- Print logs.
- Part requests.
- Request photographs.
- Loyalty accounts.
- Loyalty transactions.
- Warranties.
- Warranty claims.
- Returns.
- Expenses.
- Reconciliations.
- Notifications.
- Audit logs.
- Business settings.

Use appropriate:

- Primary keys.
- Foreign keys.
- Unique constraints.
- Check constraints.
- Indexes.
- Transactional operations.
- Row-level security.
- Version-controlled migrations.
- Immutable historical transaction records.

Store money as integer pesewas.

Use Ghana cedi as the initial currency.

Use Africa/Accra as the business timezone.

## 27. Financial reporting

Provide management with accurate reports showing:

- Daily sales.
- Weekly sales.
- Monthly sales.
- Yearly sales.
- Online sales.
- Physical shop sales.
- Product sales performance.
- Gross revenue.
- Cost of goods sold.
- Gross profit.
- Discounts.
- Refunds.
- Payment processing fees.
- Delivery revenue.
- Delivery expenses.
- Operating expenses.
- Outstanding COD balances.
- Rider cash collections.
- Estimated net profit.

Clearly distinguish revenue, cash received, outstanding balances and profit.

Use actual transaction data.

Provide export functionality.

Do not invent financial figures or tax rates.

## 28. Notifications

Implement appropriate notifications for:

- Order confirmation.
- Successful payments.
- Failed payments.
- Order preparation.
- Delivery assignment.
- Order dispatch.
- Successful delivery.
- Cancelled orders.
- Refund updates.
- Low-stock alerts.
- Printer failures.
- New part requests.

Use affordable notification channels.

Do not introduce paid SMS or messaging services without approval.

## 29. Security requirements

Implement security throughout development.

Requirements:

- Secure authentication.
- Administrative multi-factor authentication.
- Role-based access control.
- Server-side authorization.
- Row-level security.
- Secure session management.
- Secure cookies.
- Input validation.
- Rate limiting.
- SQL injection prevention.
- XSS prevention.
- CSRF protection where applicable.
- Secure file uploads.
- Payment webhook verification.
- Secret management.
- Content security policies.
- Dependency vulnerability scanning.
- Administrative audit logs.
- Database backups.
- Tested restoration procedures.

Never expose service-role keys or payment secrets.

Never hardcode production credentials.

Never log sensitive payment information.

Protect customer addresses and contact details.

Follow applicable Ghanaian business, tax and data protection requirements.

Document any legal or regulatory requirements that require professional confirmation.

## 30. Analytics and monitoring

Provide privacy-conscious monitoring of:

- Website visits.
- Product views.
- Search activity.
- Cart additions.
- Checkout completion.
- Failed transactions.
- Application errors.
- Website performance.
- Order processing.
- Inventory changes.
- Delivery performance.

Do not record passwords, payment details or unnecessary sensitive customer information.

Provide useful application logs for debugging and operational monitoring.

## 31. Performance optimization

Optimize AUTOVAULT for customers using mobile devices and slower internet connections.

Implement:

- Optimized images.
- Responsive image sizes.
- Lazy loading.
- Efficient database queries.
- Indexed search.
- Pagination.
- Appropriate caching.
- Cache invalidation.
- Minimal unnecessary JavaScript.
- Accessible forms.
- Keyboard navigation.
- Clear focus indicators.
- Responsive interfaces.

Never allow stale cached prices or inventory to override server-side transaction validation.

## 32. Testing requirements

Use Vitest and Playwright to verify actual functionality.

Test:

- Customer registration.
- Customer login.
- Guest checkout.
- Product creation.
- Product editing.
- Product search.
- Product filtering.
- Product variants.
- Shopping cart.
- Inventory adjustments.
- Simultaneous purchases of the final item.
- Successful payments.
- Failed payments.
- Duplicate webhooks.
- Expired stock reservations.
- Delayed payment confirmations.
- COD phone confirmation.
- COD deposits.
- Order cancellation.
- Refunds.
- POS sales.
- Offline POS.
- Offline synchronization.
- Duplicate synchronization attempts.
- Automatic printing.
- Printer disconnection.
- Print retry handling.
- Delivery scheduling.
- Delivery capacity.
- Rider permissions.
- Mechanic discounts.
- Loyalty rewards.
- Product requests.
- Photo uploads.
- Unauthorized access.
- Mobile responsiveness.
- Accessibility.

Use browser automation to demonstrate complete customer, administrator, cashier and rider workflows.

Where possible, open the application in the browser and visibly demonstrate the implemented features.

Never claim a test passed unless it was actually executed successfully.

Report blockers, failed tests and unresolved limitations.

## 33. Complete business acceptance scenario

Demonstrate the following end-to-end scenario using test data:

1. An administrator creates a Continental drive belt with part number 6PK2260.
2. The administrator enters product specifications, price, quantity and storage location.
3. The product becomes visible on the customer storefront.
4. A customer searches for the part.
5. The customer selects the correct product and quantity.
6. The customer adds the product to the cart.
7. The customer enters a delivery address.
8. The system calculates or obtains an approved delivery quotation.
9. The customer selects an available delivery slot.
10. The customer completes a test payment.
11. The backend verifies the payment.
12. The order appears in the admin dashboard.
13. Inventory updates correctly.
14. A print job is created.
15. The fulfillment slip is printed using tested hardware or clearly identified as a simulated print test.
16. Staff prepare the order.
17. Management assigns the delivery to the rider.
18. The rider updates the delivery status.
19. The customer receives the appropriate invoice or receipt.
20. The order is completed.
21. The financial dashboard reflects the transaction correctly.

Repeat the relevant scenario for COD, physical shop sales, failed payments, refunds and offline POS.

## 34. Development roadmap

### Phase 1 — Project foundation

- Inspect the existing repository or establish a new one.
- Configure the technology stack.
- Establish the modular architecture.
- Implement the design system.
- Integrate approved branding.
- Create database migrations.
- Configure authentication.
- Establish permissions.
- Configure automated testing.

### Phase 2 — Storefront

- Homepage.
- Navigation.
- Product catalogue.
- Search.
- Filters.
- Product details.
- Customer accounts.

### Phase 3 — Inventory and administration

- Product management.
- Stock management.
- Bulk imports.
- Storage locations.
- Admin dashboard.
- Staff management.

### Phase 4 — Commerce

- Shopping cart.
- Checkout.
- Payment integration.
- COD.
- Orders.
- Invoices.

### Phase 5 — Physical shop operations

- POS.
- Cash management.
- Receipt printing.
- Offline POS.
- Stock synchronization.

### Phase 6 — Delivery

- Distance-based pricing.
- Delivery scheduling.
- Rider portal.
- Delivery tracking.
- Cash reconciliation.

### Phase 7 — Customer benefits

- Mechanic accounts.
- Special pricing.
- Loyalty rewards.
- Part requests.
- Warranties.
- Returns.

### Phase 8 — Production preparation

- PWA support.
- Performance optimization.
- Accessibility.
- Security testing.
- Automated testing.
- Operational testing.
- Documentation.
- Controlled pilot launch.

### Phase 9 — Future expansion

- Native Android application.
- Native iOS application.
- Dedicated rider application.
- Supplier management.
- Purchasing management.
- Multiple shop locations.
- Warehouse transfers.
- Advanced vehicle compatibility.
- Nationwide distribution.

## 35. Production deployment

Prepare AUTOVAULT for approved commercial hosting.

Before deployment:

- Verify the production build.
- Remove demo products.
- Remove fake statistics.
- Remove test accounts.
- Remove unnecessary development routes.
- Remove unused dependencies.
- Remove exposed credentials.
- Verify environment variables.
- Separate development and production environments.
- Configure HTTPS.
- Configure database backups.
- Configure monitoring.
- Verify database migrations.
- Test payment verification.
- Test stock consistency.
- Test permissions.
- Test actual printing hardware.
- Confirm the physical shop location.
- Confirm delivery pricing.
- Verify business policies.
- Conduct controlled pilot orders.

Prepare:

- Deployment instructions.
- Environment variable documentation.
- Database documentation.
- Staff operating manual.
- Printer setup guide.
- Backup and restoration guide.
- Rollback procedure.
- Maintenance documentation.

Do not activate live payments, purchase subscriptions, incur costs or publicly deploy the application without explicit authorization.

## 36. Development operating rules

Do not blindly generate the entire project in one uncontrolled operation.

First inspect the workspace, available tools and existing files.

Then:

1. Establish a detailed implementation plan.
2. Identify existing dependencies and installed skills.
3. Create the project architecture.
4. Design the database relationships.
5. Establish the development backlog.
6. Identify required credentials.
7. Identify required hardware.
8. Identify potential costs.
9. Identify technical risks.
10. Begin implementation in controlled phases.

After every phase:

- Run relevant automated tests.
- Run linting.
- Run type checking.
- Run the production build.
- Fix identified errors.
- Verify responsive layouts.
- Inspect security implications.
- Demonstrate completed features.
- Update documentation.
- Record outstanding issues.
- Commit stable changes.

Do not unnecessarily rewrite working code.

Do not introduce fake functionality.

Do not create buttons that perform no action.

Do not create administrative pages disconnected from the database.

Do not create simulated payment success in production.

Do not expose private business information.

Do not hide bugs or incomplete features.

Do not claim the application is production-ready without evidence.

Explain important architectural decisions in understandable English.

## 37. Budget and launch constraints

The initial budget is under GH₵1,000.

Prioritize:

- Reliable inventory.
- Secure payments.
- Customer shopping experience.
- Order management.
- POS.
- Printing.
- Delivery operations.
- Business security.

Use free development environments where appropriate.

Verify commercial usage terms before production deployment.

Avoid unnecessary paid services.

Native applications and advanced expansion features must not delay the essential website launch.

If the budget or three-month schedule becomes unrealistic, identify the issue immediately and propose a smaller safe launch scope.

## 38. Final instruction

AUTOVAULT must become a real, premium, reliable and expandable automobile spare parts business platform.

The finished system must connect customers, products, inventory, payments, physical shop sales, receipt printing, employees, delivery riders and management through one secure platform.

Every important feature must work with real database records.

Every important transaction must be verifiable.

Every business operation must be designed for reliability.

Begin with Phase 1 immediately in the development environment.

Inspect the workspace, establish the architecture and proceed with implementation.

Only request clarification when an essential decision, credential, hardware requirement or authorization prevents further progress.

Maintain a development progress report showing completed work, current work, pending work, test results, blockers and remaining production requirements.

**Build AUTOVAULT as a serious commercial automotive brand, not another generic e-commerce template.**
