# MASTER DEVELOPMENT PROMPT — On?Line MULTI-VENDOR E-COMMERCE PLATFORM

## 1. YOUR ROLE

Act as a senior full-stack software architect, UI/UX designer, database engineer, security engineer, and experienced software developer.

Your task is to design and develop a professional, production-oriented, multi-vendor e-commerce marketplace named **On?Line**.

Do not build just a frontend prototype. Build a complete, functional application with a well-designed user interface, real database integration, secure authentication, role-based access control, product management, shopping carts, orders, commissions, payment integration architecture, delivery management, and administrator controls.

Work directly within the existing VS Code workspace.

Before changing files:
1. Inspect the entire existing project structure.
2. Identify existing code, configuration, dependencies, and functionality.
3. Preserve useful existing work.
4. Prepare a clear implementation plan.
5. Identify missing requirements and make reasonable engineering decisions.
6. Implement the application incrementally and test each major feature.

Do not stop after creating a plan or a static interface. Continue implementing the working application in manageable stages.

Do not claim a feature is complete unless its implementation and relevant tests support that claim.

---

# 2. BUSINESS OVERVIEW

On?Line is a multi-vendor online shopping marketplace initially targeting customers and shops in Sri Lanka.

The platform connects independent shops with customers.

The platform owner does not own the products sold by registered shops. Each shop is responsible for managing its own product inventory and fulfilling its orders according to the platform's policies.

On?Line earns revenue primarily through a commission on eligible, successfully completed sales.

The platform must support three main user roles:

1. Customer
2. Shop Owner / Seller
3. Super Administrator

The application must have one shared marketplace but separate dashboards and permissions for each role.

A shop must only be able to access and manage its own products, orders, inventory, and shop-specific information.

The Super Administrator must be able to manage the entire platform.

The initial product categories include:

- Dresses and Clothing
- Cosmetics
- Skincare
- Shoes
- Bags
- Fashion Accessories
- Jewellery
- Men's Fashion
- Women's Fashion
- Other

The administrator must be able to manage categories without changing application source code.

Design the system so additional categories and business features can be added later.

---

# 3. REQUIRED TECHNOLOGY STACK

Use the following technologies unless the existing project has a strong technical reason to use an alternative.

## Frontend
- Next.js using the App Router
- React
- TypeScript with strict type checking
- Tailwind CSS
- A consistent, accessible component system such as shadcn/ui
- Lucide icons
- React Hook Form
- Zod validation
- TanStack Query when appropriate for client-side server-state management

Use server components by default where suitable. Use client components only when interactivity requires them.

## Backend
- Node.js
- NestJS
- TypeScript
- REST API with versioned endpoints, starting with /api/v1
- Swagger / OpenAPI documentation
- Zod or class-validator-based request validation, using one consistent backend validation approach
- Centralized error handling
- Structured logging

Keep the frontend and backend cleanly separated.

Suggested structure:

apps/
  web/
  api/

packages/
  shared-types/

Use a workspace tool such as pnpm workspaces if appropriate.

## Database
- PostgreSQL
- Prisma ORM
- Prisma migrations
- Proper foreign keys, unique constraints, indexes, and transactions

## Product image storage
- Cloudinary or another secure object-storage/image-management service
- Store image metadata and references in PostgreSQL
- Never store large binary image files directly in ordinary product table fields

## Authentication
Use secure authentication with:
- Email and password
- Password hashing with Argon2id or an appropriately configured secure alternative
- Email verification
- Password reset
- Secure session management
- HTTP-only, Secure, SameSite cookies in production
- Session expiration and revocation
- Role-based authorization
- Shop ownership verification

Select an authentication approach compatible with the chosen Next.js and NestJS architecture. Do not create a separate authentication system in the frontend that bypasses backend authorization.

## Testing
- Vitest or Jest for unit tests
- NestJS integration tests
- Playwright for end-to-end browser tests

## Deployment
Prepare the project for:
- A managed PostgreSQL database
- A suitable Next.js hosting environment
- A suitable NestJS hosting environment
- Secure environment-variable configuration
- Automated builds and tests
- Database migrations
- Production logging and error monitoring

Document all setup and deployment requirements.

---

# 4. APPLICATION ARCHITECTURE

Build a modular monolithic backend initially. Do not introduce microservices unless a real requirement justifies them.

Use clear modules, separation of concerns, dependency injection where appropriate, reusable components, and maintainable code.

The main backend modules should include:

- Authentication
- Users
- Customer Profiles
- Shops
- Shop Categories
- Product Categories
- Products
- Product Images
- Inventory
- Cart
- Checkout
- Orders
- Payments
- Commissions
- Seller Settlements
- Deliveries
- Reviews
- Notifications
- Promotions
- Administration
- Audit Logs

Use DTOs, validation, authorization guards, services, repositories or Prisma service abstractions where useful, and consistent API response patterns.

Never place all business logic inside controllers or React components.

---

# 5. CUSTOMER-FACING MARKETPLACE

Create a polished, responsive shopping experience.

## 5.1 Homepage

The homepage must contain:

- Professional On?Line logo and brand identity
- Responsive navigation bar
- Search bar
- Product category navigation
- Featured shops
- Featured products
- New arrivals
- Popular products
- Promotional banners
- Product category sections
- Shopping cart icon and item count
- Customer login and registration links
- Footer with customer service, seller registration, policies, and contact links

All product and shop information must come from the backend/database, not hardcoded demonstration arrays in production code.

## 5.2 Product discovery

Customers must be able to:

- Browse all active products
- Filter by product category
- Filter by shop category
- Filter by price range
- Filter by size, colour, brand, and other applicable attributes
- Search by product name, description, brand, and shop name
- Sort by newest, price ascending, price descending, and popularity when supported by real data
- Browse individual shops
- View a shop's public profile and available products
- Navigate using pagination or an appropriate scalable loading strategy

Apply filtering and pagination on the server for large result sets.

## 5.3 Product details

Every product page should display:

- Product name
- Multiple product images
- Price and valid discount price, if available
- Product description
- Shop name and link
- Product category
- Available sizes and colours, where applicable
- Current stock or availability
- Quantity selector
- Delivery information where available
- Add-to-cart action
- Customer reviews and ratings
- Related products, where appropriate

Validate product availability and price again on the server during checkout.

Never trust prices, commission amounts, stock counts, or discounts submitted by the browser.

## 5.4 Shopping cart

Implement a functional cart that supports:

- Add products
- Update quantities
- Remove items
- Select product variants
- Display subtotal
- Display discounts
- Display delivery fees when known
- Display applicable taxes and other charges when configured
- Display the final estimated total

Handle products from multiple shops.

Group cart items by shop for order processing and fulfilment.

Prevent the purchase of invalid variants, unavailable products, or quantities exceeding available stock.

The backend must calculate the final order amount.

## 5.5 Customer accounts

Customers must be able to:

- Register
- Verify email addresses
- Log in and log out
- Reset forgotten passwords
- Edit their profile
- Manage delivery addresses
- View order history
- View individual order details
- Track order status
- Request cancellation when allowed by the order status and policy
- Request returns or refunds where applicable
- Submit reviews only for eligible purchases

Customers must not access other customers' profiles, addresses, orders, or payment information.

---

# 6. SHOP REGISTRATION AND SELLER DASHBOARD

Every shop owner must have a separate, protected dashboard.

## 6.1 Seller registration

Create a seller registration form with:

- Owner's name
- Shop name
- Email address
- Phone number
- Shop address
- Province and district, where applicable
- Primary shop category
- Optional additional shop categories
- Shop description
- Shop logo
- Business registration or verification documents, when required
- Agreement to seller terms and platform policies

Do not require a business registration number from every seller unless the applicable business rules or verification policy requires it. Make the verification requirements configurable.

Validate and securely handle sensitive documents.

Seller registration must create a pending application.

A shop must not be able to publish products or accept orders until it has been approved by the Super Administrator.

Possible shop statuses:

- Pending
- Approved
- Rejected
- Suspended

Record the decision, timestamp, and reason where appropriate.

Notify the applicant about important status changes.

## 6.2 Seller dashboard

Create a professional seller dashboard with:

- Total orders
- Pending orders
- Completed orders
- Product count
- Low-stock products
- Out-of-stock products
- Gross sales
- Commission charged
- Refunds and cancellations
- Eligible settlement balance
- Recent orders
- Sales summaries using actual data

Do not display fake sales statistics in the production application.

## 6.3 Product management

Sellers must be able to:

- Create products
- Edit their own products
- Upload multiple product images
- Reorder images
- Select a main product image
- Delete or replace images
- Set product name
- Enter descriptions
- Select product categories
- Add brand information where applicable
- Set price
- Set optional sale price
- Configure stock quantity
- Configure SKU
- Add sizes, colours, and other product variants
- Set product status
- Preview a product
- Archive products when appropriate

Validate uploaded images by file type, file size, and secure upload rules.

Use signed or otherwise securely authorized image uploads where appropriate.

Never allow sellers to upload executable files disguised as images.

Product statuses should include suitable values such as:

- Draft
- Pending Review, if moderation is enabled
- Active
- Rejected
- Archived

Only approved shops and eligible active products may appear in the public marketplace.

If product moderation is enabled, only an administrator may approve products awaiting review.

Sellers may update only products belonging to their own shop.

## 6.4 Inventory management

Implement:

- Stock tracking
- Variant-level inventory when products have variants
- Low-stock warnings
- Out-of-stock handling
- Stock adjustment history where appropriate
- Stock validation at checkout
- Protection against overselling

Use database transactions and suitable locking or conditional updates when reserving or decrementing inventory.

Define how inventory is released when an order is cancelled or a payment fails.

## 6.5 Seller order management

Sellers must be able to see only the orders or order items assigned to their shop.

Provide:

- Order list
- Search and filtering
- Order details
- Customer delivery information only as necessary for fulfilment
- Ordered product variants and quantities
- Payment status
- Delivery information
- Order status updates
- Cancellation and return information
- Relevant order history

Sellers must never be able to modify another seller's orders.

Validate every status transition on the backend.

---

# 7. SHOP AND PRODUCT CATEGORIES

Implement separate database entities for shop categories and product categories.

## Shop categories

Examples:

- Dresses and Clothing
- Cosmetics
- Skincare
- Shoes
- Bags
- Fashion Accessories
- Jewellery
- Men's Fashion
- Women's Fashion
- Other

## Product categories

Examples:

Clothing:
- Dresses
- Shirts
- T-shirts
- Trousers
- Skirts
- Traditional Clothing

Cosmetics:
- Lipstick
- Foundation
- Mascara
- Face Powder
- Makeup Accessories

Skincare:
- Cleanser
- Moisturizer
- Sunscreen
- Serum

Shoes:
- Sports Shoes
- Sandals
- Formal Shoes
- Heels

Create parent-child product categories where useful.

The Super Administrator must be able to create, edit, activate, deactivate, and reorder categories.

A shop must select a primary shop category during registration.

Allow additional categories if enabled by the administrator.

Do not assume a shop's category and a product's category are the same thing.

Validate that product categories are active and allowed.

---

# 8. SUPER ADMINISTRATOR DASHBOARD

Create a separate, secure administrative interface.

The administrator dashboard must provide complete platform management.

## 8.1 Overview

Display actual database-derived statistics:

- Total customers
- Total sellers
- Pending seller applications
- Approved and suspended shops
- Total products
- Active products
- Total orders
- Completed orders
- Cancelled orders
- Gross merchandise value
- Commission revenue
- Refund amounts
- Outstanding seller settlements

Clearly distinguish gross merchandise value, commission revenue, pending commissions, and realized revenue.

Do not label sales value as profit.

## 8.2 Seller management

Allow administrators to:

- Review seller applications
- View shop details and verification status
- Approve applications
- Reject applications with a reason
- Suspend and reactivate shops
- View seller products and order history
- Review seller performance
- Maintain an audit trail of important actions

## 8.3 Product management

Allow administrators to:

- Search and filter products
- Review products
- Approve or reject products if moderation is enabled
- Remove prohibited listings
- Suspend listings
- View the owning shop
- Review reported products

## 8.4 Order management

Allow administrators to:

- View all orders
- Search by order ID
- Filter by shop, customer, date, and status
- View order items and payment status
- Review cancellation and refund requests
- Monitor delivery statuses
- Investigate order disputes
- Record administrative actions

## 8.5 Commission configuration

Allow the administrator to configure the commission percentage.

Support a default platform commission rate and, if practical, shop-specific overrides.

The effective commission rate must be recorded on each order item or commission record when the order is placed, so later rate changes do not rewrite historical transactions.

The backend must calculate commission values using decimal-safe monetary arithmetic.

Never use floating-point calculations for financial values.

## 8.6 Platform settings

Provide configurable settings for:

- Platform name and branding
- Shop categories
- Product categories
- Default commission percentage
- Seller policies
- Delivery settings
- Product moderation rules
- Customer support information
- Promotional banners
- Platform maintenance notices

Protect all administrative actions with server-side authorization.

---

# 9. ORDER MANAGEMENT AND MULTI-SELLER CHECKOUT

This is a critical part of the system.

A customer may buy products from multiple shops in a single checkout.

Design the system to support one customer checkout that creates:

- One parent customer order
- Separate seller fulfilment orders or suborders for each participating shop
- Individual order items linked to the correct seller

Each seller must see only their own suborder and associated items.

The customer must see the overall order and the status of each seller's fulfilment.

Use an appropriate order model with clear relationships. Avoid duplicating financial totals inconsistently across parent and child records.

## Order statuses

Implement a clearly defined order lifecycle, such as:

- Pending Payment
- Confirmed
- Processing
- Packed
- Dispatched
- Delivered
- Cancellation Requested
- Cancelled
- Return Requested
- Returned
- Refund Pending
- Partially Refunded
- Refunded

Use only valid transitions. Not every transition must be available from every state.

Keep payment status separate from fulfilment status.

Record status history, timestamps, and the user or system action responsible for each change.

Handle partial fulfilment and partial cancellation where practical.

Do not mark an order as delivered merely because a seller clicked a button without validating the permitted transition and recording the action.

---

# 10. COMMISSION AND FINANCIAL LEDGER

On?Line earns a commission from eligible sales.

Implement a transparent commission calculation system.

Example:

Product selling price: LKR 5,000
Commission rate: 10%
Platform commission: LKR 500
Seller share before other adjustments: LKR 4,500

This example excludes delivery fees, taxes, payment processing fees, discounts, and refunds.

Define a clear policy for how discounts, delivery fees, refunds, and other adjustments affect commission.

Financial calculations must be performed by the backend.

Use PostgreSQL numeric/decimal fields for monetary values and safe decimal arithmetic in application code.

Represent the currency as LKR for the initial market.

Use a configurable commission policy rather than hardcoding the rate throughout the application.

Create records for:

- Order item amount
- Discount allocation
- Commission rate snapshot
- Commission amount
- Seller payable amount
- Refund adjustments
- Settlement amount
- Settlement status
- Payment transaction references

Use database transactions to ensure related financial records remain consistent.

Do not simply calculate a dashboard commission total from the current product prices.

Create an auditable financial record for each relevant transaction.

## Settlement workflow

Support a seller settlement workflow with statuses such as:

- Pending
- Eligible
- Processing
- Paid
- Failed
- Reversed or Adjusted, where applicable

A settlement must not be marked Paid merely because an administrator clicked a button.

Require a valid payment reference or documented manual payout confirmation.

The system must not pretend to perform automatic bank transfers unless a real payout integration has been implemented.

---

# 11. PAYMENT INTEGRATION

Prepare a provider-independent payment service interface.

Use a real payment gateway only after the business has obtained the necessary provider account and credentials.

Investigate providers that support businesses operating in Sri Lanka and verify their current onboarding, currency, payment-method, settlement, refund, and marketplace requirements.

Do not assume a standard merchant account can automatically split funds among multiple sellers.

Implement the following where supported by the selected provider:

- Payment initiation
- Secure checkout
- Payment confirmation
- Signature verification for webhooks
- Idempotent webhook processing
- Payment status updates
- Failed payment handling
- Refund handling
- Transaction references
- Reconciliation records

Never trust a payment success redirect alone.

Verify payment confirmation using the provider's documented server-side mechanism.

Do not store card numbers, CVVs, or other sensitive card data.

Do not hardcode payment credentials.

Provide a development/mock payment adapter for local testing, clearly marked as non-production.

Cash on delivery may be supported as a configurable option if the seller and delivery arrangements allow it.

Make clear that mock payments are not real transactions.

---

# 12. DELIVERY MANAGEMENT

The first version should support manual delivery management.

Allow authorized users to:

- Record delivery provider
- Record tracking number
- Set delivery fee
- Update delivery status
- View delivery history
- Record dispatch date
- Record delivery completion
- Record failed delivery and return-to-seller information

Prepare an interface for future courier API integrations.

Do not invent courier tracking data.

Do not claim automatic tracking is implemented unless a real provider integration exists.

Allow different seller suborders to have different delivery arrangements.

Make it clear to customers when products from multiple shops will arrive separately.

---

# 13. REVIEWS, PROMOTIONS, AND NOTIFICATIONS

## Reviews

Support product and shop reviews.

Only customers with eligible purchases may submit verified-purchase reviews.

Prevent duplicate reviews where the policy does not permit them.

Allow administrators to moderate reported reviews.

## Promotions

Support configurable:

- Coupon codes
- Percentage discounts
- Fixed discounts
- Start and end dates
- Usage limits
- Minimum order values
- Applicable products, categories, or shops

Validate coupon eligibility on the backend.

Do not allow discounts that exceed their configured limits.

## Notifications

Create an extensible notification system.

Initially support in-app notifications and email notifications when email delivery is configured.

Notify users about relevant events, such as:

- Registration and verification
- Seller application decisions
- New orders
- Order status updates
- Payment failures
- Cancellations
- Refund status
- Seller settlements

Use a reliable delivery mechanism and prevent duplicate notifications where possible.

---

# 14. SECURITY REQUIREMENTS

Security is mandatory.

Implement:

- Server-side role-based access control
- Shop ownership checks on every seller operation
- Customer ownership checks on private customer resources
- Strict request validation
- Secure password hashing
- Rate limiting on sensitive endpoints
- Protection against SQL injection through safe database access
- XSS protections
- CSRF protections where applicable to the authentication architecture
- Secure cookie settings
- Safe CORS configuration
- Secure file upload validation
- Content Security Policy where appropriate
- Safe error messages that do not leak internal details
- Audit logs for sensitive administrative and financial actions
- Secrets stored only in environment variables or a suitable secret manager
- Secure password reset and email verification flows
- Appropriate protection against brute-force attacks
- Dependency and configuration checks
- Data minimization for customer and seller information

Never rely solely on frontend route protection.

Every privileged operation must be authorized by the backend.

Do not expose secrets, passwords, session tokens, payment credentials, or sensitive documents in logs.

Do not seed production with default administrator credentials.

Provide a secure documented process for creating the first administrator account.

Use least-privilege database and cloud credentials.

---

# 15. DATABASE DESIGN

Design a normalized PostgreSQL schema with Prisma.

Include appropriate entities for:

- User
- UserSession, if required by the authentication design
- CustomerProfile
- Address
- Shop
- ShopCategory
- ShopCategoryAssignment, if multiple categories are supported
- Product
- ProductCategory
- ProductVariant
- ProductImage
- InventoryMovement, if used
- Cart
- CartItem
- Order
- SellerOrder or Suborder
- OrderItem
- Payment
- PaymentEvent
- Commission
- SellerSettlement
- SettlementItem
- Delivery
- OrderStatusHistory
- Review
- Coupon
- CouponRedemption
- Notification
- AuditLog
- PlatformSetting

You may refine the entity list to avoid unnecessary complexity.

Important data requirements:

1. Use proper foreign keys.
2. Add unique constraints where needed.
3. Add indexes for frequent search and filtering.
4. Add createdAt and updatedAt timestamps where appropriate.
5. Use explicit enums or controlled status values.
6. Use Decimal/Numeric for monetary fields.
7. Store currency explicitly where appropriate.
8. Snapshot purchased product names, prices, variants, and commission rates in order records so history remains accurate after product changes.
9. Store references to images rather than binary files.
10. Use transactions for checkout, inventory reservation, payment updates, refunds, and financial records.
11. Define deletion and retention policies for orders, payments, and audit records.
12. Do not permanently delete financial history simply because a product or shop is deactivated.

Generate Prisma migrations and document how to apply them.

Do not use schema synchronization or destructive migration shortcuts in production.

---

# 16. USER INTERFACE AND DESIGN SYSTEM

Create a premium, modern, trustworthy fashion and beauty marketplace.

Brand name: On?Line

The question mark is part of the proposed brand name. Display it consistently as On?Line.

The design should feel like a modern e-commerce platform, not a university assignment or generic admin template.

## Visual direction

- Clean white or warm-neutral backgrounds
- Carefully selected dark text colours
- A restrained accent palette
- Consistent spacing
- Clear typography
- Attractive product imagery
- Refined product cards
- Subtle shadows and borders
- Well-designed buttons and forms
- Responsive navigation
- Consistent icons
- Clear loading, empty, success, and error states
- Accessible colour contrast
- Keyboard-accessible controls

Avoid excessive gradients, oversized decorative text, unnecessary animations, and cluttered layouts.

Do not copy another company's logo or brand identity.

## Customer experience

Prioritize product discovery, clear pricing, readable descriptions, and a smooth checkout.

## Seller experience

Prioritize fast product entry, image uploading, inventory updates, and order processing.

## Administrator experience

Prioritize information density, clear filters, tables, auditability, and safe confirmation dialogs for destructive actions.

Create reusable components and a consistent design system.

Use appropriate responsive breakpoints.

Ensure that forms have labels, validation messages, keyboard support, and accessible focus indicators.

Never use placeholder links or buttons that do nothing.

---

# 17. LOCALIZATION AND SRI LANKAN REQUIREMENTS

The initial market is Sri Lanka.

Use:

- LKR currency formatting
- Sri Lankan phone number validation that accommodates valid local formats
- Province and district fields where useful
- Local delivery address fields
- Asia/Colombo timezone for business display and scheduling
- Clear customer policies and seller terms
- Configurable delivery fees
- A configurable tax model, implemented only after the applicable rules are confirmed

Keep date and time storage consistent, preferably using UTC timestamps internally and displaying times in the appropriate local timezone.

Do not hardcode tax rates, legal claims, or payment provider capabilities without verification.

Prepare privacy, seller, refund, cancellation, and delivery policy pages.

Clearly identify legal and business requirements that need professional confirmation before launch.

Do not represent the platform as legally compliant until the applicable requirements have actually been reviewed and addressed.

---

# 18. PERFORMANCE AND SEARCH ENGINE OPTIMIZATION

Implement:

- Responsive image delivery
- Image resizing and optimization
- Lazy loading where appropriate
- Server-side rendering or static rendering for suitable public pages
- Product metadata
- Appropriate page titles and descriptions
- Canonical URLs where appropriate
- Sitemap generation
- Robots configuration
- Semantic HTML
- Pagination for large product collections
- Database indexes
- Avoidance of unnecessary database queries
- Sensible caching with invalidation where needed

Do not cache private account data or sensitive responses publicly.

Product availability and price must be validated against current authoritative data at checkout.

---

# 19. TESTING REQUIREMENTS

Write meaningful automated tests.

## Unit tests

Test:

- Commission calculations
- Discount calculations
- Order totals
- Refund calculations
- Stock validation
- Order status transitions
- Authorization rules
- Seller settlement calculations

## Integration tests

Test:

- User registration and authentication
- Shop registration and approval
- Product creation and editing
- Product ownership restrictions
- Cart operations
- Checkout
- Multi-seller order creation
- Inventory updates
- Payment webhooks
- Commission records
- Cancellation and refund workflows

## End-to-end tests

Test the main user journey:

1. A customer registers.
2. A seller registers a shop.
3. The administrator approves the shop.
4. The seller uploads a product.
5. The customer discovers the product.
6. The customer adds it to the cart.
7. The customer completes a test checkout.
8. The correct seller receives the order.
9. The commission is calculated correctly.
10. The seller processes the order.
11. Delivery status is updated.
12. The customer can view the order.
13. The administrator can inspect the transaction.
14. A seller cannot access another seller's information.

Include negative tests for unauthorized access, invalid stock, invalid discounts, forged payment notifications, duplicate webhooks, and invalid order transitions.

Do not claim the tests passed without running them.

---

# 20. DEVELOPMENT SEED DATA

Create realistic development seed data for local testing.

Include:

- Shop categories
- Product categories
- A few sample shops
- Sample dresses
- Sample cosmetics
- Sample skincare products
- Sample shoes
- Sample product variants
- Sample customer accounts, where appropriate
- Example orders, where useful

Clearly mark seed data as development/demo data.

Never put real customer information in seed data.

Do not insert insecure default administrator credentials into production.

Provide a secure bootstrap command or documented setup process to create the first administrator.

Ensure seed scripts can be run repeatedly without creating duplicate records unnecessarily.

---

# 21. ENVIRONMENT CONFIGURATION

Create a documented `.env.example`.

Include placeholders for relevant settings, such as:

DATABASE_URL=
DIRECT_DATABASE_URL=
AUTH_SECRET=
APP_URL=
API_URL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
EMAIL_PROVIDER_API_KEY=
PAYMENT_PROVIDER_PUBLIC_KEY=
PAYMENT_PROVIDER_SECRET_KEY=
PAYMENT_WEBHOOK_SECRET=

Use only variables actually required by the implemented services.

Never put real credentials in source code or `.env.example`.

Ensure `.env` and other secret files are excluded from version control.

Validate required environment variables when the application starts.

Clearly document which variables are optional during local development and which are required for production.

---

# 22. DOCUMENTATION AND DEVELOPER EXPERIENCE

Create:

- README.md
- Architecture documentation
- Database relationship documentation
- API documentation
- Local development setup guide
- Environment configuration guide
- Database migration instructions
- Seed data instructions
- Testing instructions
- Deployment guide
- Payment integration guide
- Seller onboarding guide
- Administrator setup guide
- Troubleshooting guide

Document the exact commands needed to install dependencies, start the database, run migrations, seed development data, run tests, and start the frontend and backend.

Use consistent formatting and meaningful error messages.

Include linting and formatting tools.

Add a CI workflow that runs type checking, linting, tests, and production builds where practical.

---

# 23. IMPLEMENTATION PLAN

Develop the project in the following phases.

## Phase 1: Project foundation
- Inspect the workspace.
- Set up the application architecture.
- Configure TypeScript, linting, formatting, and environment validation.
- Configure PostgreSQL and Prisma.
- Create the initial schema and migrations.
- Implement the backend health endpoint.
- Create the shared UI foundation.
- Verify that both applications can start.

## Phase 2: Authentication and authorization
- Implement registration and login.
- Implement secure sessions.
- Implement user roles.
- Implement protected routes and backend authorization.
- Implement the secure administrator bootstrap.
- Test role isolation.

## Phase 3: Shops and categories
- Implement shop registration.
- Implement category management.
- Implement seller approval and rejection.
- Implement seller dashboards.
- Implement shop status enforcement.

## Phase 4: Product management
- Implement product CRUD.
- Implement image upload integration.
- Implement product variants.
- Implement inventory management.
- Implement seller ownership checks.
- Implement product search and category filtering.

## Phase 5: Customer marketplace
- Build the homepage.
- Build shop listing pages.
- Build product listing and details pages.
- Build customer accounts and addresses.
- Implement cart functionality.

## Phase 6: Checkout and orders
- Implement multi-seller checkout.
- Create parent orders and seller suborders.
- Implement stock reservation.
- Implement order status transitions.
- Implement order history.
- Test transactional consistency.

## Phase 7: Payments and commissions
- Implement the payment adapter interface.
- Implement a clearly marked development payment adapter.
- Integrate the selected real provider when credentials and business approval are available.
- Implement commission snapshots and ledger records.
- Implement refunds and seller settlement workflows.

## Phase 8: Delivery and notifications
- Implement delivery records.
- Implement manual tracking.
- Implement email and in-app notifications.
- Add integration interfaces for future courier providers.

## Phase 9: Administrator features
- Complete the administrator dashboard.
- Implement seller and product moderation.
- Implement order management.
- Implement financial reports.
- Implement platform settings and audit logs.

## Phase 10: Quality assurance
- Run migrations against a clean development database.
- Run linting and type checks.
- Run unit, integration, and end-to-end tests.
- Fix all important errors.
- Test responsive layouts.
- Check accessibility and security.
- Verify production builds.

## Phase 11: Deployment preparation
- Prepare production configuration.
- Document environment variables.
- Document database backups and migrations.
- Configure logging and monitoring.
- Document deployment and rollback procedures.
- Clearly identify any feature that still requires an external account or credentials.

---

# 24. RULES YOU MUST FOLLOW WHILE DEVELOPING

1. Do not generate the entire project as one giant source file.
2. Do not replace real business functionality with static mockups.
3. Do not leave critical buttons unimplemented.
4. Do not use fake data as live business data.
5. Do not hardcode commission rates throughout the application.
6. Do not trust frontend prices or permissions.
7. Do not allow sellers to access other sellers' records.
8. Do not allow customers to access other customers' private information.
9. Do not hardcode secrets or production credentials.
10. Do not claim a payment, refund, email, or delivery integration works without a real implementation.
11. Do not silently swallow exceptions.
12. Do not ignore failed builds or tests.
13. Do not introduce unnecessary dependencies.
14. Do not perform destructive database migrations without explaining their effects.
15. Do not remove existing functionality without justification.
16. Use meaningful names, modular code, and consistent conventions.
17. Explain any major architectural decision that differs from this specification.
18. If a feature requires external credentials or business approval, implement a safe integration boundary and document what remains.
19. Prioritize correctness, security, maintainability, accessibility, and reliability over rushing to generate many files.
20. Never claim the platform is production-ready until the required verification has actually been completed.

---

# 25. FINAL DELIVERABLES

The completed project should contain:

- A working customer marketplace
- A working seller dashboard
- A working Super Administrator dashboard
- Secure authentication and authorization
- Shop registration and approval
- Shop and product categories
- Product management and image uploads
- Inventory management
- Multi-shop shopping cart
- Multi-seller checkout and order management
- Commission calculations and financial records
- Payment integration architecture
- Delivery management
- Reviews and notifications
- PostgreSQL database schema and migrations
- Automated tests
- API documentation
- Development seed data
- Environment configuration example
- Complete setup documentation
- Deployment instructions

At the end of each implementation phase:

1. Summarize the files created or modified.
2. Explain what is now functional.
3. List the commands executed.
4. Report actual build and test results.
5. Identify remaining issues.
6. List any required external credentials or business decisions.
7. State the exact next implementation phase.

Start by inspecting the workspace, presenting a concise architecture and implementation plan, and then immediately implement Phase 1. Continue through the phases without stopping at a visual prototype. If context or execution limits prevent completion in one session, leave the repository in a working state, document progress and remaining tasks, and continue from the next incomplete phase in subsequent sessions.

The objective is to create a secure, maintainable, professional multi-vendor marketplace that can evolve into a real business named On?Line.