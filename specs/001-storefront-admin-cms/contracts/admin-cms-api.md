# API & Service Contracts: Integrated Admin CMS (`/admin`)

**Feature**: `001-storefront-admin-cms`  
**Security**: Server-side session cookie (`jose` + `bcryptjs`) + RBAC guard + Zod validation + `AuditLog`

---

## 1. Admin RBAC Permission Matrix

| Capability | `SUPER_ADMIN` | `CATALOG_MANAGER` | `ORDER_MANAGER` | `CUSTOMER` |
|------------|:---:|:---:|:---:|:---:|
| `/admin` Dashboard KPIs | ✅ | ✅ (Catalog) | ✅ (Orders) | ❌ |
| Products / Variants / Images CRUD | ✅ | ✅ | ❌ | ❌ |
| Categories / Brands / Banners CRUD | ✅ | ✅ | ❌ | ❌ |
| Orders List, Status Update & Slip | ✅ | ❌ | ✅ | ❌ |
| Digital Payment Receipt Verify/Reject | ✅ | ❌ | ✅ | ❌ |
| Coupons, FAQs & Reviews Moderation | ✅ | ✅ | ❌ | ❌ |
| Store Settings (Delivery Fee, Zones, Raast) | ✅ | ❌ | ❌ | ❌ |
| Staff Roles & Audit Logs | ✅ | ❌ | ❌ | ❌ |

---

## 2. Admin Endpoints & Server Actions

### Authentication
- `POST /api/auth/login` → Validates email/password with `bcryptjs`, sets HTTP-only JWT cookie.
- `POST /api/auth/register` → Customer self-registration (`role: CUSTOMER` forced server-side).
- `POST /api/auth/logout` → Clears HTTP-only session cookie.

### Dashboard KPIs (`GET /api/admin/dashboard`)
- **Output (`200`)**: `{ totalRevenuePkr, totalOrders, pendingCodOrders, pendingPaymentVerifications, lowStockCount, totalActiveProducts, recentOrders, lowStockVariants }`

### Product & Catalog CMS
- `POST /api/uploads/product` → Multipart image upload (`image/jpeg | image/png | image/webp`, max `5 MB`) returning `/uploads/products/<uuid>.<ext>`.
- `POST /api/admin/products` / `PATCH /api/admin/products/[id]` / `DELETE /api/admin/products/[id]` (soft-archive or delete when safe)
- `POST /api/admin/products/[id]/duplicate` → Clones product, specs, tags, images, and variants with `-copy` slug/SKU suffix in `DRAFT` state.
- `PATCH /api/admin/products/[id]/images/reorder` → Updates `sortOrder` & `isPrimary`.
- `POST/PATCH/DELETE` for `/api/admin/categories`, `/api/admin/brands`, `/api/admin/banners`.

### Orders, Payment Verification & COD Shipping Slip
- `GET /api/admin/orders` → Filter by `status`, `paymentMethod`, `paymentStatus`, `fulfillmentType`, `q` (orderNumber/phone/name).
- `PATCH /api/admin/orders/[id]/payment` → `{ decision: "VERIFIED" | "REJECTED", note?: string }` (`AuditLog` recorded).
- `PATCH /api/admin/orders/[id]/status` → `{ nextStatus: OrderStatus }`:
  - Validates state machine transitions.
  - On `CANCELLED` from `PENDING`/`CONFIRMED`/`PACKED`, atomically increments stock back for every `OrderItem` inside `prisma.$transaction`.
  - Records `AuditLog`.
- `GET /api/admin/orders/[id]/slip` (or dedicated printable route `/admin/orders/[id]/slip`) → Renders printable/exportable COD & Store Pickup shipping invoice containing Order ID (`KSW-2026-XXXX`), origin shop address (`Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi`), customer shipping/pickup details, itemized PKR breakdown, payment method/verification status, and COD amount due.

### Store Settings, Coupons, FAQs, Reviews & RBAC
- `GET / PUT /api/admin/settings` → Updates `karachiDeliveryFeePkr` (default `500`), `supportedKarachiZones`, `shopAddress`, and Bank/Raast/Easypaisa/JazzCash instructions (`SUPER_ADMIN` only + `AuditLog`).
- `POST / PATCH / DELETE /api/admin/coupons`, `/api/admin/faqs`, `PATCH /api/admin/reviews/[id]`.
- `GET / PATCH /api/admin/users/[id]/role` & `GET /api/admin/audit-logs` (`SUPER_ADMIN` only).
