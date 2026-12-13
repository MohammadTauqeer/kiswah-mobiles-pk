# API & Service Contracts: Storefront, Checkout & AI-Ready Domain Services

**Feature**: `001-storefront-admin-cms`  
**Validation**: Zod (strict TypeScript DTOs, zero `any`)

---

## 1. Error Envelope Standard

All Route Handlers (`/api/...`) and Server Actions return a typed discriminated union or structured JSON error:

- `400 VALIDATION_ERROR`: Zod field errors `{ code, message, fieldErrors }`
- `401 UNAUTHORIZED`: Missing or expired session
- `403 FORBIDDEN`: Insufficient RBAC role
- `404 NOT_FOUND`: Resource not found
- `409 CONFLICT`: Stock insufficiency (`INSUFFICIENT_STOCK`), duplicate SKU/slug, or invalid state transition
- `422 UNPROCESSABLE_ENTITY`: Out-of-city delivery (`OUT_OF_DELIVERY_ZONE`), invalid/expired coupon, or missing payment proof

---

## 2. Storefront HTTP Endpoints & Server Actions

### `GET /api/products` (Catalog Search & Filter)
- **Query Params (Zod)**: `q?: string`, `category?: string`, `brand?: string`, `minPrice?: number`, `maxPrice?: number`, `badge?: AuthenticityTag`, `inStock?: boolean`, `sort?: 'newest' | 'price_asc' | 'price_desc' | 'best_selling'`, `page?: number`, `limit?: number`
- **Output (`200`)**: `{ items: ProductSummaryDTO[], total: number, page: number, totalPages: number }`

### `POST /api/uploads/receipt` (Checkout Payment Receipt Upload)
- **Input**: `multipart/form-data` with `file` (`image/jpeg | image/png | image/webp`, max `5 MB`)
- **Output (`201`)**: `{ url: "/uploads/receipts/<uuid>.<ext>" }`
- **Errors**: `400` invalid MIME/size, `500` storage error

### `POST /api/checkout` (or Server Action `placeOrderAction`)
- **Input (Zod)**:
  ```ts
  {
    idempotencyKey: string; // UUID per checkout session
    fulfillmentType: "KARACHI_DELIVERY" | "STORE_PICKUP";
    customerName: string;
    customerPhone: string; // /^(?:\+92|0)3\d{9}$/
    customerEmail?: string;
    city: string; // must be "Karachi" when KARACHI_DELIVERY
    karachiZone?: string; // must exist in StoreSettings.supportedKarachiZones
    streetAddress?: string; // required when KARACHI_DELIVERY
    customerNotes?: string;
    paymentMethod: "COD" | "BANK_TRANSFER" | "RAAST" | "EASYPAISA" | "JAZZCASH";
    transactionId?: string; // required for non-COD
    paymentReceiptUrl?: string; // validated /uploads/receipts/... path
    couponCode?: string;
    items: Array<{ variantId: string; quantity: number }>;
  }
  ```
- **Server Rules**:
  1. Check `idempotencyKey`; if order already exists, return `200` with existing `OrderConfirmationDTO`.
  2. If `fulfillmentType === "KARACHI_DELIVERY"`, enforce `city === "Karachi"` and supported `karachiZone`; otherwise return `422 OUT_OF_DELIVERY_ZONE` with polite message and Store Pickup alternative (`"Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi"`).
  3. Delivery fee: `0` PKR for `STORE_PICKUP`, `StoreSettings.karachiDeliveryFeePkr` (default `500`) for `KARACHI_DELIVERY` (never free delivery).
  4. Inside `prisma.$transaction`: validate variant prices & active status, decrement stock atomically (`stock >= quantity`), validate/increment coupon, generate `KSW-2026-XXXX`, insert `Order` + `OrderItem` snapshots.
- **Output (`201`)**: `{ orderNumber: "KSW-2026-0001", totalPkr: number, deliveryFeePkr: number, fulfillmentType, paymentMethod, paymentStatus, shopAddress }`

### `GET /api/orders/track?orderNumber=KSW-2026-XXXX&phone=03...`
- **Output (`200`)**: `{ orderNumber, status, paymentMethod, paymentStatus, fulfillmentType, deliveryAddress, subtotalPkr, discountPkr, deliveryFeePkr, totalPkr, items, createdAt, updatedAt, shopAddress }`
- **Errors**: `404` if `orderNumber` + normalized `phone` do not match (no partial leakage).

### `POST /api/coupons/validate`
- **Input**: `{ code: string, subtotalPkr: number }`
- **Output (`200`)**: `{ valid: true, code, discountPkr, discountType, discountValue }` | `422` reason

### `POST /api/reviews`
- **Input**: `{ productId: string, authorName: string, rating: 1..5, comment: string }`
- **Behavior**: Creates review with `isApproved: false` (or verified flag if logged-in buyer has matching delivered order) pending Admin CMS moderation.

---

## 3. AI-Ready Structured Server-Side Services (`src/services/`)

Pure TypeScript service functions (zero UI/React dependencies):
- `ProductService.searchProducts(filters)` → `PaginatedProductsDTO`
- `ProductService.getProductBySlug(slug)` → `ProductDetailDTO | null`
- `CategoryService.listActiveCategories()` → `CategoryDTO[]`
- `OrderService.trackOrder({ orderNumber, phone })` → `OrderTrackingDTO | null`
- `FaqService.listPublishedFaqs(query?)` → `FAQEntryDTO[]`
- `StoreSettingsService.getPublicSettings()` → `{ shopAddress, karachiDeliveryFeePkr, supportedKarachiZones, paymentInstructions }`
