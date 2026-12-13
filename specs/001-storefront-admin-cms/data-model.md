# Data Model: Kiswah-Stores.PK (PostgreSQL + Prisma)

**Feature**: `001-storefront-admin-cms`  
**Date**: 2026-12-11  
**ORM**: Prisma ORM (`postgresql`)

---

## 1. Enumerations

| Enum | Values | Purpose |
|------|--------|---------|
| `UserRole` | `CUSTOMER`, `ORDER_MANAGER`, `CATALOG_MANAGER`, `SUPER_ADMIN` | RBAC permission boundary |
| `ProductStatus` | `DRAFT`, `PUBLISHED`, `ARCHIVED` | Safe CMS publishing & soft archive |
| `AuthenticityTag` | `ORIGINAL_SEALED`, `OFFICIAL_WARRANTY`, `PTA_APPROVED`, `ORIGINAL_ACCESSORY` | Trust & filter badges |
| `FulfillmentType` | `KARACHI_DELIVERY`, `STORE_PICKUP` | PKR 500 Karachi delivery vs. PKR 0 pickup |
| `PaymentMethod` | `COD`, `BANK_TRANSFER`, `RAAST`, `EASYPAISA`, `JAZZCASH` | Supported local payment options |
| `PaymentVerificationStatus` | `NOT_REQUIRED`, `PENDING_VERIFICATION`, `VERIFIED`, `REJECTED` | Admin verification for non-COD orders |
| `OrderStatus` | `PENDING`, `CONFIRMED`, `PACKED`, `DISPATCHED`, `DELIVERED`, `CANCELLED` | Validated order lifecycle |
| `DiscountType` | `PERCENTAGE`, `FIXED_PKR` | Coupon math |

---

## 2. Entity Definitions & Relationships

### `User`
- `id`: `String @id @default(cuid())`
- `name`: `String`
- `email`: `String @unique`
- `phone`: `String?`
- `passwordHash`: `String` (bcrypt)
- `role`: `UserRole @default(CUSTOMER)`
- `isActive`: `Boolean @default(true)`
- `createdAt`, `updatedAt`: `DateTime`
- Relations: `addresses (CustomerAddress[])`, `orders (Order[])`, `auditLogs (AuditLog[])`, `reviews (ProductReview[])`

### `CustomerAddress`
- `id`: `String @id @default(cuid())`
- `userId`: `String` -> `User`
- `label`: `String` (e.g., `"Home"`, `"Office"`)
- `recipientName`: `String`
- `phone`: `String`
- `city`: `String` (enforced `"Karachi"`)
- `karachiZone`: `String`
- `streetAddress`: `String`
- `isDefault`: `Boolean @default(false)`

### `Category`
- `id`: `String @id @default(cuid())`
- `name`: `String`
- `slug`: `String @unique`
- `description`: `String?`
- `imageUrl`: `String?`
- `isFeatured`: `Boolean @default(false)`
- `sortOrder`: `Int @default(0)`
- `isActive`: `Boolean @default(true)`
- Relations: `products (Product[])`

### `Brand`
- `id`: `String @id @default(cuid())`
- `name`: `String`
- `slug`: `String @unique`
- `logoUrl`: `String?`
- `authenticityNote`: `String?`
- `isFeatured`: `Boolean @default(false)`
- `sortOrder`: `Int @default(0)`
- `isActive`: `Boolean @default(true)`
- Relations: `products (Product[])`

### `HeroBanner`
- `id`: `String @id @default(cuid())`
- `title`: `String`
- `subtitle`: `String?`
- `ctaLabel`: `String`
- `ctaHref`: `String`
- `imageUrl`: `String`
- `mobileImageUrl`: `String?`
- `sortOrder`: `Int @default(0)`
- `isActive`: `Boolean @default(true)`

### `Product`
- `id`: `String @id @default(cuid())`
- `title`: `String`
- `slug`: `String @unique`
- `shortDescription`: `String`
- `description`: `String`
- `categoryId`: `String` -> `Category`
- `brandId`: `String` -> `Brand`
- `specs`: `Json` (array of `{ label: string; value: string }` validated by Zod)
- `authenticityTags`: `AuthenticityTag[]`
- `warrantyInfo`: `String` (e.g., `"1 Year Official Brand Warranty"`)
- `isPtaApproved`: `Boolean @default(false)`
- `isFeatured`: `Boolean @default(false)`
- `isFlashDeal`: `Boolean @default(false)`
- `salesCount`: `Int @default(0)` (supports `Best Selling` sort)
- `status`: `ProductStatus @default(DRAFT)`
- `createdAt`, `updatedAt`: `DateTime`
- Relations: `variants (ProductVariant[])`, `images (ProductImage[])`, `reviews (ProductReview[])`
- Indexes: `@@index([status, categoryId])`, `@@index([status, brandId])`, `@@index([status, isFeatured])`, `@@index([status, isFlashDeal])`

### `ProductVariant`
- `id`: `String @id @default(cuid())`
- `productId`: `String` -> `Product @onDelete(Cascade)`
- `sku`: `String @unique`
- `name`: `String` (e.g., `"Black / 65W / 1.5m"`)
- `attributes`: `Json` (e.g., `{ color?: string; wattage?: string; length?: string; storage?: string }`)
- `pricePkr`: `Int` (whole PKR integer, strictly `>= 1`)
- `compareAtPricePkr`: `Int?` (optional original PKR price; must be `> pricePkr` when set)
- `stock`: `Int @default(0)`
- `lowStockThreshold`: `Int @default(5)`
- `isActive`: `Boolean @default(true)`
- Indexes: `@@index([productId, isActive])`, `@@index([stock])`

### `ProductImage`
- `id`: `String @id @default(cuid())`
- `productId`: `String` -> `Product @onDelete(Cascade)`
- `url`: `String`
- `alt`: `String`
- `sortOrder`: `Int @default(0)`
- `isPrimary`: `Boolean @default(false)`

### `ProductReview`
- `id`: `String @id @default(cuid())`
- `productId`: `String` -> `Product @onDelete(Cascade)`
- `userId`: `String?` -> `User`
- `authorName`: `String`
- `rating`: `Int` (1–5)
- `comment`: `String`
- `isVerifiedPurchase`: `Boolean @default(false)`
- `isApproved`: `Boolean @default(false)`
- `createdAt`: `DateTime @default(now())`

### `Coupon`
- `id`: `String @id @default(cuid())`
- `code`: `String @unique` (stored uppercase)
- `discountType`: `DiscountType`
- `discountValue`: `Int` (% 1-90 or fixed PKR amount)
- `minOrderPkr`: `Int @default(0)`
- `maxDiscountPkr`: `Int?`
- `startsAt`: `DateTime?`
- `expiresAt`: `DateTime?`
- `usageLimit`: `Int?`
- `usedCount`: `Int @default(0)`
- `isActive`: `Boolean @default(true)`

### `Order` & `OrderItem` & `OrderSequence`
- `OrderSequence`: `year Int @id`, `lastValue Int @default(0)` (atomic counter generating `KSW-2026-0001`, etc.)
- `Order`:
  - `id`: `String @id @default(cuid())`
  - `orderNumber`: `String @unique` (`KSW-YYYY-XXXX`)
  - `idempotencyKey`: `String @unique`
  - `userId`: `String?` -> `User`
  - `fulfillmentType`: `FulfillmentType`
  - `customerName`: `String`
  - `customerPhone`: `String` (normalized `+923XXXXXXXXX` or `03XXXXXXXXX`)
  - `customerEmail`: `String?`
  - `city`: `String` (`"Karachi"`)
  - `karachiZone`: `String?` (`null` for `STORE_PICKUP`)
  - `deliveryAddress`: `String` (shop address snapshot for `STORE_PICKUP`)
  - `customerNotes`: `String?`
  - `paymentMethod`: `PaymentMethod`
  - `transactionId`: `String?` (required for `BANK_TRANSFER`, `RAAST`, `EASYPAISA`, `JAZZCASH`)
  - `paymentReceiptUrl`: `String?`
  - `paymentStatus`: `PaymentVerificationStatus`
  - `status`: `OrderStatus @default(PENDING)`
  - `couponCode`: `String?`
  - `subtotalPkr`: `Int`
  - `discountPkr`: `Int @default(0)`
  - `deliveryFeePkr`: `Int` (`500` or configured Karachi fee for `KARACHI_DELIVERY`, `0` for `STORE_PICKUP`)
  - `totalPkr`: `Int`
  - `createdAt`, `updatedAt`: `DateTime`
  - Indexes: `@@index([orderNumber, customerPhone])`, `@@index([status, createdAt])`, `@@index([paymentMethod, paymentStatus])`
- `OrderItem` (immutable historical snapshot):
  - `id`: `String @id @default(cuid())`
  - `orderId`: `String` -> `Order @onDelete(Cascade)`
  - `productId`: `String?` -> `Product @onDelete(SetNull)`
  - `variantId`: `String?` -> `ProductVariant @onDelete(SetNull)`
  - `productTitle`: `String`
  - `variantName`: `String`
  - `sku`: `String`
  - `unitPricePkr`: `Int`
  - `quantity`: `Int`
  - `lineTotalPkr`: `Int`

### `StoreSettings` (Singleton `id = "default"`)
- `id`: `String @id @default("default")`
- `storeName`: `String @default("Kiswah-Stores.PK")`
- `shopAddress`: `String @default("Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi")`
- `supportPhone`: `String`
- `supportEmail`: `String`
- `karachiDeliveryFeePkr`: `Int @default(500)` (no free-shipping threshold field)
- `supportedKarachiZones`: `Json` (`string[]`)
- `bankTransferDetails`: `String`
- `raastDetails`: `String`
- `easypaisaDetails`: `String`
- `jazzcashDetails`: `String`
- `updatedAt`: `DateTime`

### `FAQEntry`
- `id`: `String @id @default(cuid())`
- `category`: `String` (e.g., `"Authenticity & Warranty"`, `"Karachi Delivery & Pickup"`, `"Payments"`, `"Returns"`)
- `question`: `String`
- `answer`: `String`
- `sortOrder`: `Int @default(0)`
- `isPublished`: `Boolean @default(true)`

### `AuditLog`
- `id`: `String @id @default(cuid())`
- `actorId`: `String` -> `User`
- `actorEmail`: `String`
- `action`: `String` (e.g., `"PRODUCT_PRICE_UPDATED"`, `"ORDER_STATUS_CHANGED"`, `"PAYMENT_VERIFIED"`, `"SETTINGS_UPDATED"`)
- `entityType`: `String`
- `entityId`: `String`
- `summary`: `String`
- `metadata`: `Json?`
- `createdAt`: `DateTime @default(now())`
- Indexes: `@@index([entityType, entityId])`, `@@index([createdAt])`

---

## 3. Order Status State Machine Rules

- `PENDING` → `CONFIRMED` | `CANCELLED`
- `CONFIRMED` → `PACKED` | `CANCELLED`
- `PACKED` → `DISPATCHED` | `CANCELLED`
- `DISPATCHED` → `DELIVERED`
- `DELIVERED` → *(terminal)*
- `CANCELLED` → *(terminal; triggers atomic stock restoration for `OrderItem` variants)*
- **Payment Guard**: Non-COD orders (`BANK_TRANSFER`, `RAAST`, `EASYPAISA`, `JAZZCASH`) SHOULD warn or require `paymentStatus === 'VERIFIED'` before transitioning to `CONFIRMED` / `DISPATCHED`.
