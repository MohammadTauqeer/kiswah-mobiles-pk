# Feature Specification: Kiswah-Stores.PK E-Commerce Storefront & Integrated Admin CMS

**Feature Branch**: `001-storefront-admin-cms`  
**Created**: 2026-12-11  
**Status**: Draft  
**Input**: User description: "Update and refine the existing specification in specs/001-storefront-admin-cms/spec.md for Kiswah-Stores.PK to strictly match visual identity (Deep Black, Royal Purple, Emerald Green accents & hovers), 200+ seeded editable catalog items, local payment methods (COD, Bank Transfer, Raast, Easypaisa, JazzCash with Transaction ID & receipt screenshot upload), and strict Karachi-only delivery (PKR 500 flat fee, Korangi Crossing / Bhittai Colony & supported Karachi zones, blocking out-of-city orders) plus PKR 0 Store Pickup at Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sleek Storefront Discovery, Catalog Filtering & Genuine Product Inspection (Priority: P1)

A Karachi shopper visits Kiswah-Stores.PK (primarily on mobile) and experiences a sleek tech storefront styled with **Deep Black**, **Royal Purple**, and **Emerald Green** accents and interactive **Emerald Green hover states** across buttons, product cards, navigation links, and CTAs. The homepage presents a CMS-managed hero banner slider, a Trust & Authenticity bar (*100% Original Products*, *Official Brand Warranty*, *Karachi Delivery & Store Pickup*, *Easy 7-Day Replacement*), a Featured Categories grid (*Smartphones, Earbuds & Audio, Fast Chargers & Cables, Power Banks, Smartwatches, Cases & Protectors*), Flash Deals / Best Sellers, and a Brand Showcase (*Apple, Samsung, Anker, Baseus, Xiaomi, Joyroom, Audionic*). Launching with **200+ pre-populated realistic electronics and mobile accessories**, shoppers search or filter by Brand, Category, PKR Price Range, Authenticity/Condition badge (*100% Original Sealed*, *Official Brand Warranty*, *PTA Approved*), and Stock Availability, sort results (*Newest*, *Price Low-to-High*, *Price High-to-Low*, *Best Selling*), and inspect a Product Detail Page (PDP) featuring a zoomable multi-image gallery, PKR pricing with `% saved`, SKU, live stock count, authenticity/warranty badge, technical specs table, variant selector (color, cable length, wattage), quantity selector, `Add to Cart`, `Buy Now`, sticky bottom mobile action bar, Customer Reviews, and a Footer displaying the physical shop address (**Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi**).

**Why this priority**: Product discovery, visual polish, and trust verification across a rich 200+ product catalog are the foundation of storefront conversion; without credible catalog browsing and authenticity signals, shoppers will not initiate checkout.

**Independent Test**: Can be fully tested by launching with the 200+ pre-populated catalog items, browsing the homepage, category/search pages, and PDPs on mobile and desktop viewports, verifying Deep Black / Royal Purple / Emerald Green visual styling and hover states, filters, sorting, zoom gallery, sticky mobile bar, authenticity badges, PKR savings math, loading skeletons, empty states, and Footer shop address display.

**Acceptance Scenarios**:

1. **Given** the store is initialized with 200+ seeded genuine products, categories, brands, and hero banners, **When** a shopper opens the homepage, **Then** they see the Deep Black, Royal Purple, and Emerald Green themed storefront (with Emerald Green hover feedback on interactive controls), the hero slider, the 4-pillar Trust & Authenticity bar, Featured Categories, Flash Deals / Best Sellers, Brand Showcase, and the shop address **Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi** in the Footer.
2. **Given** a 200+ item catalog spanning multiple brands, categories, PKR prices, authenticity badges, and stock states, **When** a shopper searches globally or filters by Brand, Category, Price Range (PKR), Authenticity/Condition badge, and Stock Availability and changes sorting (*Newest*, *Price Low-to-High*, *Price High-to-Low*, *Best Selling*), **Then** matching products update with accessible loading skeletons and show a clear empty state if no items match.
3. **Given** a product with multiple images, variants (e.g., color, cable length, wattage), compare-at price, technical specifications, and customer reviews, **When** a shopper views its PDP and switches variants, **Then** the zoomable gallery, original/discounted PKR price, `% saved` indicator, SKU, live stock count, authenticity/warranty badges, and sticky bottom mobile action bar (`Add to Cart` / `Buy Now`) reflect the selected variant accurately.
4. **Given** an out-of-stock product or variant, **When** a shopper views the listing or PDP, **Then** it is clearly marked out of stock and `Add to Cart` / `Buy Now` actions are disabled.

---

### User Story 2 - Cart Drawer, Karachi-Only Delivery / Store Pickup & Local Payment Checkout (Priority: P1)

A shopper adds genuine products to their cart (via `Add to Cart` or direct `Buy Now`), inspects items in either a slide-out cart drawer or full cart page, applies an optional promo code, and checks out as a guest or logged-in customer choosing either **Karachi Local Delivery** (fixed flat **PKR 500** fee with no free delivery and no nationwide shipping, strictly validated for Karachi areas around Korangi Crossing / Bhittai Colony and supported Karachi zones) or **Store Pickup** (**PKR 0** fee at **Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi**). The shopper pays via **Cash on Delivery (COD)**, **Bank Transfer**, **Raast**, **Easypaisa**, or **JazzCash**—entering a Transaction ID and uploading a payment receipt/screenshot for digital/bank transfers—and receives a unique Order Tracking ID (`KSW-2026-XXXX`).

**Why this priority**: Checkout is the core revenue-generating workflow and strictly enforces Karachi-only delivery boundaries, the PKR 500 flat fee (zero free-delivery leaks), PKR 0 Store Pickup, all five Pakistani payment methods, and atomic inventory protection.

**Independent Test**: Can be fully tested by using `Add to Cart` and `Buy Now`, testing a supported Karachi zone (verifying PKR 500 flat fee regardless of cart subtotal), testing an out-of-city address (verifying polite blocking), testing Store Pickup (verifying PKR 0 fee and shop address display), submitting a COD order and an Easypaisa/JazzCash/Raast/Bank Transfer order with Transaction ID + receipt upload, and verifying atomic stock deduction and `KSW-2026-XXXX` confirmation output.

**Acceptance Scenarios**:

1. **Given** in-stock variants, **When** a shopper clicks `Add to Cart` or `Buy Now`, **Then** the slide-out cart drawer (or direct checkout for `Buy Now`) opens with loading feedback, live PKR subtotal, clear notice that Karachi flat delivery is PKR 500 (no free delivery) and Store Pickup is PKR 0, and quantity controls capped by available stock.
2. **Given** a shopper on checkout choosing **Karachi Local Delivery**, **When** they enter an address inside Korangi Crossing / Bhittai Colony or another supported Karachi zone, **Then** a fixed delivery fee of **PKR 500** (or Admin-configured flat Karachi rate) is added; **When** they enter an address outside Karachi, **Then** checkout is blocked with a polite notice explaining delivery is strictly limited to Karachi supported zones (or Store Pickup).
3. **Given** a shopper on checkout choosing **Store Pickup**, **When** selected, **Then** the delivery fee becomes **PKR 0** and the physical pickup location **Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi** is prominently displayed.
4. **Given** a shopper selecting **Cash on Delivery (COD)**, **Bank Transfer**, **Raast**, **Easypaisa**, or **JazzCash**, **When** selecting Bank Transfer, Raast, Easypaisa, or JazzCash, **Then** checkout requires a **Transaction ID** and allows uploading a **payment receipt/screenshot** for Admin verification; **When** submitted, a single order (`KSW-2026-XXXX`) is created and variant stock is atomically deducted.
5. **Given** two shoppers concurrently attempting to buy the final unit of a variant, **When** both submit checkout, **Then** only one order succeeds and the other receives a clear stock-conflict toast/notice without negative stock.

---

### User Story 3 - Public Order Tracking, Shop Contact Details, Customer Account & Store FAQs (Priority: P2)

A customer visits the public "Track Your Order" or Contact page—where the physical shop address (**Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi**) is prominently displayed—enters their Order ID (`KSW-2026-XXXX`) and Phone Number to view a live fulfillment timeline (`Pending` → `Confirmed` → `Packed` → `Dispatched` → `Delivered`, or `Ready for Pickup` / `Cancelled`) and payment verification status, optionally signs into a customer account to view saved Karachi addresses and order history, or browses structured Store FAQs.

**Why this priority**: Self-service tracking, transparent pickup/contact address visibility, and policy FAQs reduce customer support queries and lay the groundwork for future AI support integration.

**Independent Test**: Can be fully tested by opening Contact and Track Your Order pages to verify the prominent shop address, tracking a placed order via Order ID + Phone Number, signing in as a customer to view order history and saved addresses, and browsing published FAQs.

**Acceptance Scenarios**:

1. **Given** an existing order, **When** a visitor submits the matching Order ID and Phone Number on "Track Your Order", **Then** the live fulfillment timeline (`Pending` → `Confirmed` → `Packed` → `Dispatched` → `Delivered`, or `Cancelled`), delivery mode (Karachi Delivery vs. Store Pickup), payment verification state, and itemized PKR summary are displayed alongside the shop address **Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi**.
2. **Given** an invalid Order ID or non-matching Phone Number, **When** lookup is submitted, **Then** no order data is leaked and a clear error message is shown.
3. **Given** a registered customer, **When** they sign in and open their account dashboard, **Then** they can view past orders linked to their account and manage saved Karachi delivery addresses.
4. **Given** published FAQ entries, **When** a shopper opens the FAQ section, **Then** categorized questions and answers (covering Karachi delivery, Store Pickup, COD, Raast/Easypaisa/JazzCash, and 7-day replacement/warranty) render cleanly with loading/empty states.

---

### User Story 4 - Admin CMS Dashboard & Full Management of 200+ Seeded Catalog Items (Priority: P2)

An authorized administrator signs into the role-protected `/admin` dashboard to monitor live store KPIs (*Total Revenue in PKR*, *Total Orders*, *Pending COD Orders*, *Low-Stock Alerts*, *Total Active Products*, and *Recent Orders*) and exercise full CRUD over the **200+ pre-populated catalog products** (editing, replacing, duplicating, archiving/deleting any seeded item, toggling `Featured`/`Flash Deal`, uploading/reordering/deleting product images, setting PKR price & compare-at price, SKU, stock, warranty/authenticity/PTA tags, and variants), plus Categories, Brands (with logos/slugs), and Homepage Hero Banner slides.

**Why this priority**: The store owner relies on replacing and curating the 200+ seeded items with real inventory over time, requiring complete CMS ownership without developer edits.

**Independent Test**: Can be fully tested by authenticating at `/admin`, verifying KPI cards reflect the 200+ seeded products, editing and deleting a seeded product, creating and duplicating a new product with variants and reordered images, updating a category/brand/hero banner, and confirming non-admins are blocked server-side.

**Acceptance Scenarios**:

1. **Given** an unauthenticated user or customer account, **When** they access `/admin` or any CMS mutation endpoint, **Then** access is denied server-side with redirect/authorization error.
2. **Given** an authenticated admin on `/admin`, **When** the dashboard loads, **Then** real-time KPI cards (Total Revenue in PKR, Total Orders, Pending COD Orders, Low-Stock Alerts, Total Active Products) and Recent Orders reflect live store state.
3. **Given** any of the 200+ pre-populated products or newly created items, **When** an admin edits, replaces details/images, duplicates, toggles `Featured`/`Flash Deal`, or archives/deletes it, **Then** validated changes persist and reflect immediately on the storefront with toast feedback.
4. **Given** an admin managing Categories, Brands (logos/slugs), and Hero Banner slides, **When** they create, edit, reorder, or deactivate entries, **Then** storefront navigation, brand showcase, and homepage hero slider update accordingly.

---

### User Story 5 - Admin CMS Order Fulfillment, Digital Payment Verification, COD Slip & Store Settings (Priority: P3)

An authorized administrator inspects customer orders—including Karachi delivery zone vs. Store Pickup mode, shipping details, and **Bank Transfer / Raast / Easypaisa / JazzCash Transaction IDs & uploaded receipt screenshots**—marks digital payments as verified or rejected, updates order fulfillment status (`Pending`, `Confirmed`, `Packed`, `Dispatched`, `Delivered`, `Cancelled`) with automatic stock restoration on cancellation, prints/exports a COD/Pickup shipping invoice slip, and manages **Admin Store Settings** (configurable flat Karachi delivery fee defaulting to **PKR 500**, supported Karachi delivery zones centered around Korangi Crossing / Bhittai Colony, physical shop address **Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi**, Bank/Raast/Easypaisa/JazzCash account instructions), promo codes, and structured FAQs.

**Why this priority**: Operational verification of digital payment receipts, strict Karachi delivery zone settings, and printable COD slips are essential to daily fulfillment accuracy.

**Independent Test**: Can be fully tested in `/admin` by inspecting a Raast/Easypaisa/JazzCash order's Transaction ID and receipt image, marking payment verified, advancing order status through delivery, printing a COD invoice slip, cancelling an order to verify stock restoration, and updating the Karachi flat delivery fee, supported Karachi zones, promo codes, and FAQs in Store Settings.

**Acceptance Scenarios**:

1. **Given** an order paid via **Bank Transfer**, **Raast**, **Easypaisa**, or **JazzCash**, **When** an admin opens the order in `/admin`, **Then** they can view the customer's submitted Transaction ID and receipt screenshot and mark payment as `Verified` or `Rejected` with audit logging.
2. **Given** customer orders in Admin Orders, **When** an admin advances status (`Pending` → `Confirmed` → `Packed` → `Dispatched` → `Delivered`) or cancels an unshipped order (`Cancelled`), **Then** status updates immediately for tracking, cancellation atomically restores variant stock, and sensitive actions record audit metadata.
3. **Given** any order in `/admin`, **When** the admin clicks "Print / Export COD Shipping Slip", **Then** a printable slip displaying Order ID (`KSW-2026-XXXX`), customer address (or Store Pickup), shop origin **Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi**, itemized PKR summary, payment method/verification status, and COD payable amount is generated.
4. **Given** an admin in Store Settings, Coupons, or FAQs, **When** they update the flat Karachi delivery fee (default `PKR 500`), supported Karachi delivery areas, payment account details, promo codes, or FAQ entries, **Then** checkout validation/fees and storefront FAQs immediately reflect the updated configuration.

---

### User Story 6 - Staff RBAC Governance, Audit Logs & Customer Reviews Moderation (Priority: P3)

A Super Admin manages internal admin staff roles (`Super Admin`, `Catalog Manager`, `Order Manager`) with least-privilege permissions, inspects audit logs for sensitive catalog, price, stock, payment verification, settings, and order-status changes, and moderates customer product reviews shown on PDPs.

**Why this priority**: Granular RBAC, audit trails, and genuine review moderation safeguard multi-staff operations and keep customer reviews authentic.

**Independent Test**: Can be fully tested by assigning `Order Manager` to a staff account, verifying they can inspect/verify payments and process orders but cannot modify store settings, staff roles, or delete products, and confirming audit logs record every sensitive mutation.

**Acceptance Scenarios**:

1. **Given** a `Super Admin` managing staff accounts, **When** they assign `Catalog Manager` or `Order Manager` roles, **Then** server-side RBAC enforces route and mutation boundaries per role.
2. **Given** sensitive admin actions (price changes, stock edits, payment verification, order status transitions, Store Settings updates, role changes), **When** completed, **Then** an immutable audit entry records actor, timestamp, entity, and change summary.
3. **Given** customer reviews submitted on a product, **When** approved in the CMS, **Then** authentic customer reviews display on the PDP with aggregated rating and review count.

### Edge Cases

- **Out-of-City Delivery Attempt**: What happens if a shopper selects a city outside Karachi (e.g., Lahore, Islamabad, Rawalpindi) or an unsupported area during checkout? Checkout clearly blocks delivery submission with a polite notice explaining delivery is strictly limited to Karachi (Korangi Crossing / Bhittai Colony and supported Karachi zones) for PKR 500, while offering the **PKR 0 Store Pickup** option at **Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi**.
- **No Free Delivery Guarantee**: Even on high-value orders (e.g., PKR 200,000+ smartphones) or promo code discounts, Karachi Local Delivery still applies the configured flat **PKR 500** delivery fee (never automatically waived as "free shipping"); only **Store Pickup** has a **PKR 0** fee.
- **Missing Digital Payment Proof**: Selecting **Bank Transfer**, **Raast**, **Easypaisa**, or **JazzCash** without providing a valid Transaction ID (and optional/required receipt screenshot per payment rules) prevents checkout submission with clear field validation errors; selecting **COD** omits receipt/Transaction ID fields.
- **Out-of-Stock & Concurrent Checkout**: Adding or checking out out-of-stock items or quantities exceeding live stock is blocked on both UI and server; concurrent checkouts for the last unit resolve atomically so only one succeeds and the second sees a clear stock-conflict toast.
- **Double-Click / Slow Network Checkout Retry**: Rapid repeated taps on "Place Order" reuse an idempotency key so duplicate `KSW-2026-XXXX` orders are never created.
- **Editing/Deleting Seeded Catalog Items**: Modifying or deleting any of the 200+ initial seeded products in `/admin` works seamlessly without breaking active carts (invalid/removed items warn cleanly at checkout) or historical order snapshots.
- **Loading, Empty & Error States Everywhere**: Every async storefront and CMS surface (catalog filter, cart drawer, checkout, receipt upload, tracking lookup, `/admin` tables, image upload/reorder) displays accessible loading skeletons/spinners, empty states, and actionable toast notifications.
- **Mobile-First Navigation & Sticky PDP Action Bar**: Mobile viewports render without horizontal overflow and keep `Add to Cart` / `Buy Now` accessible via a sticky bottom action bar on PDPs.

## Requirements *(mandatory)*

### Functional Requirements

#### Visual Identity, Storefront & 200+ Catalog Scope

- **FR-001**: System MUST present a sleek tech visual theme combining **Deep Black**, **Royal Purple**, and **Emerald Green** accents with interactive **Emerald Green hover states** across buttons, product cards, navigation links, and CTAs.
- **FR-002**: System MUST render a CMS-driven Homepage featuring a Hero Banner Slider, 4-item Trust & Authenticity bar (*100% Original Products*, *Official Brand Warranty*, *Karachi Delivery & Store Pickup*, *Easy 7-Day Replacement*), Featured Categories grid (*Smartphones, Earbuds & Audio, Fast Chargers & Cables, Power Banks, Smartwatches, Cases & Protectors*), Flash Deals / Best Sellers section, Brand Showcase (*Apple, Samsung, Anker, Baseus, Xiaomi, Joyroom, Audionic*), and a Footer prominently showing the physical shop address: **Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi**.
- **FR-003**: The platform MUST initialize with **200+ seeded realistic electronics and mobile accessories products** distributed across all core categories and major brands, and every seeded item MUST be fully editable, replaceable, or deletable from the Admin CMS.
- **FR-004**: System MUST provide Category pages and global search with instant filtering by Brand, Category, Price Range (in PKR), Authenticity/Condition badge (*100% Original Sealed*, *Official Brand Warranty*, *PTA Approved*), and Stock Availability, plus sorting (*Newest*, *Price Low-to-High*, *Price High-to-Low*, *Best Selling*).
- **FR-005**: System MUST provide Product Detail Pages (PDPs) displaying a multi-image gallery with zoom, original vs. discounted PKR price and `% saved`, SKU, live stock count indicator, Authenticity & Warranty verification badge, technical specifications table, variant selector (color, cable length, wattage, etc.), quantity selector, `Add to Cart`, `Buy Now` (direct checkout), sticky bottom mobile action bar, and Customer Reviews section.

#### Cart, Strict Karachi Delivery, Store Pickup & Local Payments

- **FR-006**: System MUST provide a slide-out cart drawer and full cart page displaying live PKR subtotal, stock-bounded quantity controls, promo code application, and transparent delivery/pickup pricing (**PKR 500** flat Karachi Local Delivery with **no free delivery** and **no nationwide shipping**, or **PKR 0** Store Pickup).
- **FR-007**: Checkout MUST enforce strict **Karachi-only local delivery** centered on Korangi Crossing / Bhittai Colony and supported Karachi zones (charging the Admin-configured flat **PKR 500** fee), MUST block out-of-city addresses with a polite notice, and MUST offer a **Store Pickup** option (**PKR 0** fee) prominently displaying **Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi**.
- **FR-008**: Checkout MUST support Guest Checkout and optional logged-in Customer Checkout across five payment methods: **Cash on Delivery (COD)**, **Bank Transfer**, **Raast**, **Easypaisa**, and **JazzCash**. Non-COD transfer methods MUST capture a **Transaction ID** and **payment receipt/screenshot upload** during checkout for Admin verification.
- **FR-009**: Checkout MUST validate Pakistani contact phone numbers, perform idempotent order creation (`KSW-2026-XXXX` format), compute all PKR totals and flat delivery fees authoritatively on the server, and execute atomic stock deduction.
- **FR-010**: System MUST provide public "Track Your Order" (Order ID + Phone Number showing `Pending` → `Confirmed` → `Packed` → `Dispatched` → `Delivered` or `Cancelled` + payment verification status) and Contact sections prominently displaying **Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi**, plus optional customer login for order history and saved Karachi addresses.
- **FR-011**: Every asynchronous storefront and CMS operation MUST display accessible loading skeletons/spinners, meaningful empty states, and user-friendly toast success/error notifications or error boundaries.

#### Integrated Admin CMS (`/admin`)

- **FR-012**: System MUST restrict `/admin` login, dashboard routes, and all CMS mutations with strict server-side Role-Based Access Control (`Super Admin`, `Catalog Manager`, `Order Manager`) and validated inputs.
- **FR-013**: The `/admin` Dashboard Overview MUST display live summary metrics (Total Revenue in PKR, Total Orders, Pending COD Orders, Low-Stock Alerts, Total Active Products) and a Recent Orders table.
- **FR-014**: Authorized admins MUST have full Product Management CRUD over both seeded (200+) and new products: create, edit, replace, duplicate, archive/delete products; toggle `Featured` and `Flash Deal` flags; upload, reorder, and delete multiple product images; configure PKR price, compare-at discount price, SKU, stock quantity, brand, category, warranty info, authenticity tags (*100% Genuine*, *1 Year Official Warranty*, *PTA Approved*), technical specs, and product variants.
- **FR-015**: Authorized admins MUST be able to create, edit, and delete Categories, Brands (with logos and slugs), and Homepage Hero Banner slides (image, title, subtitle, CTA link, sort order, active toggle).
- **FR-016**: Authorized admins MUST be able to view and filter all customer orders, inspect shipping/pickup details, ordered items, and uploaded **Bank Transfer / Raast / Easypaisa / JazzCash Transaction IDs & receipt screenshots**, verify or reject payments, update order status (`Pending`, `Confirmed`, `Packed`, `Dispatched`, `Delivered`, `Cancelled`) with atomic stock deduction/restoration, and print/export a COD/Pickup shipping invoice slip.
- **FR-017**: Authorized admins MUST be able to manage Store Settings (flat Karachi delivery fee defaulting to **PKR 500**, supported Karachi delivery zones, physical shop address **Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi**, Bank/Raast/Easypaisa/JazzCash payment instructions), promo codes, customer review moderation, and structured Store FAQs.
- **FR-018**: System MUST record immutable audit logs for sensitive admin mutations (price changes, stock adjustments, payment verifications, order status changes, coupon/settings edits, role updates).

#### SEO, Performance & AI Readiness

- **FR-019**: Public storefront pages MUST implement semantic HTML, optimized responsive imagery, mobile-first layout without horizontal overflow, and dynamic SEO metadata (titles, descriptions, canonical URLs, social share tags, and structured product/offer data) per product and category route.
- **FR-020**: Server-side data services for products, categories, orders, and FAQs MUST be cleanly decoupled from UI components and expose structured, deterministic payloads enabling seamless integration of an AI Customer Support & Shopping Assistant Chatbot in future iterations.

### Key Entities *(include if feature involves data)*

- **Category**: Product grouping (name, slug, description, image, featured flag, display order, active status).
- **Brand**: Manufacturer/brand showcase item (name, slug, logo, featured flag, authorized/authenticity note, active status).
- **HeroBanner**: Homepage slider entry (title, subtitle, CTA label, target link, desktop/mobile image, sort order, active toggle).
- **Product**: Catalog item linked to Category and Brand — includes 200+ initial editable/deletable seeded items (title, slug, short summary, technical specifications list, authenticity tags, PTA-approved flag, warranty info, `Featured` flag, `Flash Deal` flag, publish status `Draft`/`Published`/`Archived`).
- **ProductVariant**: Purchasable SKU under a Product (SKU, variant attributes such as color/wattage/cable length, PKR price, compare-at PKR price, stock quantity, low-stock threshold, active status).
- **ProductImage**: Ordered product media (asset URL, alt text, display order, primary flag).
- **ProductReview**: Authentic customer product feedback (product reference, reviewer name, rating `1-5`, review comment, verified purchase flag, approved/published status, created timestamp).
- **Cart & CartItem**: Active shopping session basket (cart items referencing ProductVariant + quantity, optional applied coupon code).
- **Order & OrderItem**: Customer purchase (`KSW-2026-XXXX` order ID, idempotency key, optional customer user reference, fulfillment type `KarachiDelivery`/`StorePickup`, customer name, phone, email, Karachi zone/area, delivery address, payment method `COD`/`BankTransfer`/`Raast`/`Easypaisa`/`JazzCash`, transaction ID, receipt image URL, payment verification status `NotRequired`/`PendingVerification`/`Verified`/`Rejected`, order status `Pending`/`Confirmed`/`Packed`/`Dispatched`/`Delivered`/`Cancelled`, PKR subtotal, discount amount, delivery fee `PKR 500` or `PKR 0`, grand total, timestamps, and immutable OrderItem snapshots).
- **Coupon**: Promo code rule (code, discount type `Percentage`/`FixedPKR`, discount value, minimum PKR spend, start/expiry dates, usage limit, used count, active flag).
- **StoreSettings**: Singleton operational config (karachi flat delivery fee defaulting to `500` PKR, supported Karachi delivery zones list centered around Korangi Crossing / Bhittai Colony, shop pickup address `Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi`, Bank Transfer / Raast / Easypaisa / JazzCash account details, store support contact details).
- **FAQEntry**: Structured Q&A entry (question, answer, category/topic, sort order, published status — structured for both storefront help and future AI chatbot retrieval).
- **User & AuditLog**: Storefront customers (optional saved Karachi addresses, order history) and Admin CMS staff (`Super Admin`, `Catalog Manager`, `Order Manager`) with immutable AuditLog entries (actor, action, entity type, entity ID, delta summary, timestamp).

## Assumptions

- **Currency & Taxes**: All catalog, promo, delivery, and order values use Pakistani Rupees (`PKR` / `Rs.`), inclusive of applicable retail taxes.
- **Strict Karachi-Only Delivery Policy**: Nationwide shipping and free delivery thresholds are explicitly excluded. Delivery operates solely within supported Karachi zones (prioritizing Korangi Crossing / Bhittai Colony and nearby Karachi areas) at a configurable flat **PKR 500** fee; customers outside Karachi are politely blocked at checkout, while **Store Pickup** is always **PKR 0** at **Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi**.
- **Pre-Seeded Catalog Lifecycle**: The initial 200+ seeded items are stored in the same primary catalog repository as admin-created products, ensuring 100% edit, replace, and delete capability in `/admin`.
- **Payment Verification Flow**: COD orders enter fulfillment directly (`Pending`), while Bank Transfer, Raast, Easypaisa, and JazzCash orders record the customer's Transaction ID and uploaded receipt screenshot for Admin CMS verification (`PendingVerification` → `Verified`/`Rejected`).
- **AI Chatbot Boundary**: The AI Customer Support & Shopping Assistant Chatbot UI/LLM workflow is deferred to a future iteration; this release delivers the clean, structured server-side query services for products, categories, orders, and FAQs required for seamless plug-in.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The storefront launches with at least **200 published, realistic electronics and mobile accessories** across all core categories and brands, and 100% of those seeded items can be edited, replaced, or deleted from `/admin`.
- **SC-002**: Mobile shoppers can discover a product in the Deep Black / Royal Purple / Emerald Green storefront, inspect authenticity/warranty details, and complete a Guest checkout using **COD**, **Bank Transfer**, **Raast**, **Easypaisa**, or **JazzCash** (with Transaction ID & receipt upload) in under 3 minutes.
- **SC-003**: 100% of Karachi Local Delivery orders enforce supported Karachi zone validation and apply the exact server-configured **PKR 500** flat fee (zero free-delivery overrides), 100% of out-of-city delivery attempts are blocked politely, and 100% of **Store Pickup** orders apply **PKR 0** fee showing **Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi**.
- **SC-004**: Public storefront pages achieve mobile-first responsiveness with zero horizontal overflow, interactive Emerald Green hover feedback across interactive controls, and Core Web Vitals compliance (`LCP ≤ 2.5s`, `INP ≤ 200ms`, `CLS ≤ 0.1` on 4G mobile profiles).
- **SC-005**: 100% of `/admin` routes and CMS mutations block unauthorized or insufficient-role access while enabling authorized staff to manage the 200+ products, verify Bank/Raast/Easypaisa/JazzCash receipts, process order statuses, update Karachi delivery settings, and generate printable COD/Pickup slips in under 2 minutes.
- **SC-006**: 100% of asynchronous user flows (catalog filtering, cart drawer, receipt upload, checkout, order tracking, and CMS CRUD) display accessible loading skeletons/spinners, empty states, and clear toast notifications with zero silent failures, and decoupled domain services expose structured product, category, order, and FAQ data.
