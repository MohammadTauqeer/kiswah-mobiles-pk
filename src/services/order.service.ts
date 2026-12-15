import {
  FulfillmentType,
  OrderStatus,
  PaymentMethod,
  PaymentVerificationStatus,
  Prisma,
} from "@prisma/client";
import {
  SHOP_ADDRESS,
  calculateDeliveryFeePkr,
  validateKarachiDeliveryAddress,
} from "@/lib/karachi-zones";
import { prisma } from "@/lib/prisma";
import { checkoutSchema, type CheckoutInput } from "@/schemas/checkout.schema";
import {
  adminOrderFilterSchema,
  trackOrderSchema,
  updateOrderStatusSchema,
  verifyPaymentSchema,
  type AdminOrderFilterInput,
  type TrackOrderInput,
  type UpdateOrderStatusInput,
  type VerifyPaymentInput,
} from "@/schemas/order.schema";
import { AuditService } from "@/services/audit.service";
import type { ServiceActor } from "@/services/category.service";
import { CouponService } from "@/services/coupon.service";
import {
  ReceiptVerificationError,
  ReceiptVerificationService,
} from "@/services/receipt-verification.service";
import { StoreSettingsService } from "@/services/settings.service";

export interface OrderTrackingItemDTO {
  productTitle: string;
  variantName: string;
  sku: string;
  unitPricePkr: number;
  quantity: number;
  lineTotalPkr: number;
}

export interface OrderTrackingDTO {
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentVerificationStatus;
  fulfillmentType: FulfillmentType;
  karachiZone: string | null;
  deliveryAddress: string;
  subtotalPkr: number;
  discountPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
  items: OrderTrackingItemDTO[];
  createdAt: string;
  updatedAt: string;
  shopAddress: string;
}

export interface OrderConfirmationDTO extends OrderTrackingDTO {
  customerName: string;
  customerPhone: string;
  transactionId: string | null;
  paymentReceiptUrl: string | null;
  couponCode: string | null;
}

export interface AdminOrderDTO extends OrderConfirmationDTO {
  id: string;
  customerEmail: string | null;
  city: string;
  customerNotes: string | null;
}

export interface PaginatedAdminOrdersDTO {
  items: AdminOrderDTO[];
  total: number;
  page: number;
  totalPages: number;
}

const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PACKED", "CANCELLED"],
  PACKED: ["DISPATCHED", "CANCELLED"],
  DISPATCHED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const STOCK_RESTORABLE_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "PENDING",
  "CONFIRMED",
  "PACKED",
]);

export type OrderErrorCode =
  | "UNAUTHORIZED"
  | "VALIDATION_ERROR"
  | "OUT_OF_DELIVERY_ZONE"
  | "INSUFFICIENT_STOCK"
  | "INVALID_STATE_TRANSITION"
  | "UNPROCESSABLE_ENTITY"
  | "NOT_FOUND";

export class OrderDomainError extends Error {
  public readonly status: 400 | 401 | 404 | 409 | 422;
  public readonly code: OrderErrorCode;

  constructor(
    status: 400 | 401 | 404 | 409 | 422,
    code: OrderErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "OrderDomainError";
    this.status = status;
    this.code = code;
  }
}

/**
 * Generates local (03XXXXXXXXX) and international (+923XXXXXXXXX) variants
 * so customer phone lookup matches regardless of prefix used.
 */
function buildPhoneLookupCandidates(phone: string): string[] {
  const trimmed = phone.trim();
  if (trimmed.startsWith("+92")) {
    return [trimmed, `0${trimmed.slice(3)}`];
  }
  if (trimmed.startsWith("0")) {
    return [trimmed, `+92${trimmed.slice(1)}`];
  }
  return [trimmed];
}

function mapOrderToConfirmation(
  order: Prisma.OrderGetPayload<{
    include: {
      items: {
        select: {
          productTitle: true;
          variantName: true;
          sku: true;
          unitPricePkr: true;
          quantity: true;
          lineTotalPkr: true;
        };
      };
    };
  }>,
): OrderConfirmationDTO {
  return {
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    transactionId: order.transactionId,
    paymentReceiptUrl: order.paymentReceiptUrl,
    fulfillmentType: order.fulfillmentType,
    karachiZone: order.karachiZone,
    deliveryAddress: order.deliveryAddress,
    couponCode: order.couponCode,
    subtotalPkr: order.subtotalPkr,
    discountPkr: order.discountPkr,
    deliveryFeePkr: order.deliveryFeePkr,
    totalPkr: order.totalPkr,
    items: order.items,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    shopAddress: SHOP_ADDRESS,
  };
}

export class OrderService {
  /**
   * Authoritatively creates an order inside a single Prisma $transaction:
   * - Idempotent via unique idempotencyKey
   * - Enforces Karachi-only delivery zones (Rs. 500 flat) or Store Pickup (Rs. 0)
   * - Atomic conditional stock decrement (stock >= quantity)
   * - Server-side PKR subtotal, coupon validation, and KSW-YYYY-XXXX sequence
   */
  public static async createOrder(
    rawInput: CheckoutInput,
    userId?: string | null,
  ): Promise<{ created: boolean; order: OrderConfirmationDTO }> {
    if (!userId || userId.trim().length === 0) {
      throw new OrderDomainError(
        401,
        "UNAUTHORIZED",
        "Please sign in or create an account to place an order.",
      );
    }

    const authenticatedUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, isActive: true },
    });

    if (!authenticatedUser || !authenticatedUser.isActive) {
      throw new OrderDomainError(
        401,
        "UNAUTHORIZED",
        "Please sign in or create an account to place an order.",
      );
    }

    const parsed = checkoutSchema.safeParse(rawInput);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      const message = firstIssue?.message ?? "Invalid checkout details.";
      const isZoneIssue =
        firstIssue?.path.includes("city") ||
        firstIssue?.path.includes("karachiZone");

      throw new OrderDomainError(
        isZoneIssue ? 422 : 400,
        isZoneIssue ? "OUT_OF_DELIVERY_ZONE" : "VALIDATION_ERROR",
        message,
      );
    }

    const data = parsed.data;
    const submittedEmail = data.customerEmail?.trim().toLowerCase() ?? "";
    const accountEmail = authenticatedUser.email.trim().toLowerCase();
    if (submittedEmail.length > 0 && submittedEmail !== accountEmail) {
      throw new OrderDomainError(
        400,
        "VALIDATION_ERROR",
        "Customer email must match your signed-in account email.",
      );
    }
    const resolvedCustomerEmail = authenticatedUser.email;

    const existingReplay = await prisma.order.findUnique({
      where: { idempotencyKey: data.idempotencyKey },
      include: {
        items: {
          select: {
            productTitle: true,
            variantName: true,
            sku: true,
            unitPricePkr: true,
            quantity: true,
            lineTotalPkr: true,
          },
        },
      },
    });

    if (existingReplay) {
      return {
        created: false,
        order: mapOrderToConfirmation(existingReplay),
      };
    }

    const publicSettings = await StoreSettingsService.getPublicSettings();

    const submittedReceiptUrl =
      data.paymentReceiptUrl?.trim() || data.receiptImageUrl?.trim() || "";

    if (data.paymentMethod !== "COD") {
      try {
        await ReceiptVerificationService.verifyStoredReceiptFile(
          submittedReceiptUrl,
          {
            transactionId: data.transactionId,
            paymentMethod: data.paymentMethod,
            paymentAccounts: publicSettings.paymentAccounts,
          },
        );
      } catch (error) {
        if (error instanceof ReceiptVerificationError) {
          throw new OrderDomainError(400, "VALIDATION_ERROR", error.message);
        }
        throw new OrderDomainError(
          400,
          "VALIDATION_ERROR",
          "Unable to verify uploaded payment receipt. Please upload a valid Easypaisa, JazzCash, or Bank transaction screenshot.",
        );
      }
    }

    let normalizedCity = "Karachi";
    let matchedZone: string | null = null;
    let deliveryAddress = publicSettings.shopAddress;

    if (data.fulfillmentType === "KARACHI_DELIVERY") {
      const zoneCheck = validateKarachiDeliveryAddress(
        {
          city: data.city,
          zone: data.karachiZone ?? "",
        },
        publicSettings.supportedKarachiZones,
      );

      if (!zoneCheck.valid) {
        throw new OrderDomainError(
          422,
          "OUT_OF_DELIVERY_ZONE",
          zoneCheck.message,
        );
      }

      normalizedCity = zoneCheck.normalizedCity;
      matchedZone = zoneCheck.matchedZone;
      deliveryAddress = `${data.streetAddress!.trim()}, ${matchedZone}, ${normalizedCity}`;
    }

    const deliveryFeePkr = calculateDeliveryFeePkr(
      data.fulfillmentType,
      publicSettings.karachiDeliveryFeePkr,
    );

    const mergedMap = new Map<string, number>();
    for (const item of data.items) {
      mergedMap.set(
        item.variantId,
        (mergedMap.get(item.variantId) ?? 0) + item.quantity,
      );
    }
    const mergedItems = Array.from(mergedMap.entries())
      .map(([variantId, quantity]) => ({ variantId, quantity }))
      .sort((a, b) => a.variantId.localeCompare(b.variantId));

    const createdOrder = await prisma.$transaction(async (tx) => {
      const txExisting = await tx.order.findUnique({
        where: { idempotencyKey: data.idempotencyKey },
        include: {
          items: {
            select: {
              productTitle: true,
              variantName: true,
              sku: true,
              unitPricePkr: true,
              quantity: true,
              lineTotalPkr: true,
            },
          },
        },
      });
      if (txExisting) {
        return { replay: true as const, order: txExisting };
      }

      const variantRecords = await tx.productVariant.findMany({
        where: { id: { in: mergedItems.map((i) => i.variantId) } },
        include: {
          product: {
            select: { id: true, title: true, status: true },
          },
        },
      });
      const variantById = new Map(variantRecords.map((v) => [v.id, v]));

      let subtotalPkr = 0;
      const orderItemsCreate: Array<{
        productId: string;
        variantId: string;
        productTitle: string;
        variantName: string;
        sku: string;
        unitPricePkr: number;
        quantity: number;
        lineTotalPkr: number;
      }> = [];

      for (const reqItem of mergedItems) {
        const variant = variantById.get(reqItem.variantId);
        if (
          !variant ||
          !variant.isActive ||
          variant.product.status !== "PUBLISHED"
        ) {
          throw new OrderDomainError(
            409,
            "INSUFFICIENT_STOCK",
            "One or more items in your cart are no longer available.",
          );
        }

        const stockUpdate = await tx.productVariant.updateMany({
          where: {
            id: variant.id,
            isActive: true,
            stock: { gte: reqItem.quantity },
          },
          data: {
            stock: { decrement: reqItem.quantity },
          },
        });

        if (stockUpdate.count !== 1) {
          throw new OrderDomainError(
            409,
            "INSUFFICIENT_STOCK",
            `${variant.product.title} (${variant.name}) only has ${variant.stock} unit(s) available in stock.`,
          );
        }

        await tx.product.update({
          where: { id: variant.product.id },
          data: { salesCount: { increment: reqItem.quantity } },
        });

        const lineTotalPkr = variant.pricePkr * reqItem.quantity;
        subtotalPkr += lineTotalPkr;

        orderItemsCreate.push({
          productId: variant.product.id,
          variantId: variant.id,
          productTitle: variant.product.title,
          variantName: variant.name,
          sku: variant.sku,
          unitPricePkr: variant.pricePkr,
          quantity: reqItem.quantity,
          lineTotalPkr,
        });
      }

      let appliedCouponCode: string | null = null;
      let discountPkr = 0;

      if (data.couponCode && data.couponCode.trim().length > 0) {
        const couponRes = await CouponService.validateCoupon(
          data.couponCode,
          subtotalPkr,
          tx,
        );
        if (!couponRes.valid) {
          throw new OrderDomainError(
            422,
            "UNPROCESSABLE_ENTITY",
            couponRes.reason,
          );
        }

        const couponRow = await tx.coupon.findUnique({
          where: { id: couponRes.couponId },
          select: { id: true, usageLimit: true },
        });

        if (
          couponRow?.usageLimit !== null &&
          couponRow?.usageLimit !== undefined
        ) {
          const couponInc = await tx.coupon.updateMany({
            where: {
              id: couponRes.couponId,
              isActive: true,
              usedCount: { lt: couponRow.usageLimit },
            },
            data: { usedCount: { increment: 1 } },
          });
          if (couponInc.count !== 1) {
            throw new OrderDomainError(
              422,
              "UNPROCESSABLE_ENTITY",
              "Promo code usage limit has been reached.",
            );
          }
        } else {
          await tx.coupon.update({
            where: { id: couponRes.couponId },
            data: { usedCount: { increment: 1 } },
          });
        }

        appliedCouponCode = couponRes.code;
        discountPkr = couponRes.discountPkr;
      }

      const currentYear = new Date().getFullYear();
      const sequence = await tx.orderSequence.upsert({
        where: { year: currentYear },
        create: { year: currentYear, lastValue: 1 },
        update: { lastValue: { increment: 1 } },
      });

      const orderNumber = `KSW-${currentYear}-${String(sequence.lastValue).padStart(4, "0")}`;
      const paymentStatus: PaymentVerificationStatus =
        data.paymentMethod === "COD" ? "NOT_REQUIRED" : "PENDING_VERIFICATION";
      const totalPkr = Math.max(0, subtotalPkr - discountPkr) + deliveryFeePkr;

      const normalizedTransactionId =
        data.paymentMethod === "COD" ||
        !data.transactionId ||
        data.transactionId.trim().length === 0
          ? null
          : data.transactionId.trim();
      const normalizedReceiptUrl =
        data.paymentMethod === "COD" || submittedReceiptUrl.length === 0
          ? null
          : submittedReceiptUrl;

      const created = await tx.order.create({
        data: {
          orderNumber,
          idempotencyKey: data.idempotencyKey,
          userId: authenticatedUser.id,
          fulfillmentType: data.fulfillmentType,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          customerEmail: resolvedCustomerEmail,
          city: normalizedCity,
          karachiZone: matchedZone,
          deliveryAddress,
          customerNotes:
            data.customerNotes && data.customerNotes.length > 0
              ? data.customerNotes
              : null,
          paymentMethod: data.paymentMethod,
          transactionId: normalizedTransactionId,
          paymentReceiptUrl: normalizedReceiptUrl,
          paymentStatus,
          status: "PENDING",
          couponCode: appliedCouponCode,
          subtotalPkr,
          discountPkr,
          deliveryFeePkr,
          totalPkr,
          items: {
            create: orderItemsCreate,
          },
        },
        include: {
          items: {
            select: {
              productTitle: true,
              variantName: true,
              sku: true,
              unitPricePkr: true,
              quantity: true,
              lineTotalPkr: true,
            },
          },
        },
      });

      return { replay: false as const, order: created };
    });

    return {
      created: !createdOrder.replay,
      order: mapOrderToConfirmation(createdOrder.order),
    };
  }

  public static async getOrderConfirmation(
    orderNumber: string,
  ): Promise<OrderConfirmationDTO | null> {
    const normalized = orderNumber.trim().toUpperCase();
    const order = await prisma.order.findUnique({
      where: { orderNumber: normalized },
      include: {
        items: {
          select: {
            productTitle: true,
            variantName: true,
            sku: true,
            unitPricePkr: true,
            quantity: true,
            lineTotalPkr: true,
          },
        },
      },
    });

    return order ? mapOrderToConfirmation(order) : null;
  }

  public static async listCustomerOrders(
    userId: string,
  ): Promise<OrderConfirmationDTO[]> {
    const orders = await prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          select: {
            productTitle: true,
            variantName: true,
            sku: true,
            unitPricePkr: true,
            quantity: true,
            lineTotalPkr: true,
          },
        },
      },
    });

    return orders.map(mapOrderToConfirmation);
  }

  /**
   * Public AI-ready order tracking lookup matching both orderNumber and phone.
   * Returns null without leaking partial records if either field does not match.
   */
  public static async trackOrder(
    rawInput: TrackOrderInput,
  ): Promise<OrderTrackingDTO | null> {
    const parsed = trackOrderSchema.safeParse(rawInput);
    if (!parsed.success) {
      return null;
    }

    const phoneCandidates = buildPhoneLookupCandidates(parsed.data.phone);

    const order = await prisma.order.findFirst({
      where: {
        orderNumber: parsed.data.orderNumber,
        customerPhone: { in: phoneCandidates },
      },
      include: {
        items: {
          select: {
            productTitle: true,
            variantName: true,
            sku: true,
            unitPricePkr: true,
            quantity: true,
            lineTotalPkr: true,
          },
        },
      },
    });

    if (!order) {
      return null;
    }

    return {
      orderNumber: order.orderNumber,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      fulfillmentType: order.fulfillmentType,
      karachiZone: order.karachiZone,
      deliveryAddress: order.deliveryAddress,
      subtotalPkr: order.subtotalPkr,
      discountPkr: order.discountPkr,
      deliveryFeePkr: order.deliveryFeePkr,
      totalPkr: order.totalPkr,
      items: order.items,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
      shopAddress: SHOP_ADDRESS,
    };
  }

  private static mapAdminOrder(
    order: Prisma.OrderGetPayload<{
      include: {
        items: {
          select: {
            productTitle: true;
            variantName: true;
            sku: true;
            unitPricePkr: true;
            quantity: true;
            lineTotalPkr: true;
          };
        };
      };
    }>,
  ): AdminOrderDTO {
    return {
      ...mapOrderToConfirmation(order),
      id: order.id,
      customerEmail: order.customerEmail,
      city: order.city,
      customerNotes: order.customerNotes,
    };
  }

  public static async listAdminOrders(
    rawFilter: Partial<AdminOrderFilterInput> = {},
  ): Promise<PaginatedAdminOrdersDTO> {
    const filter = adminOrderFilterSchema.parse(rawFilter);
    const where: Prisma.OrderWhereInput = {};

    if (filter.status) {
      where.status = filter.status;
    }
    if (filter.paymentMethod) {
      where.paymentMethod = filter.paymentMethod;
    }
    if (filter.paymentStatus) {
      where.paymentStatus = filter.paymentStatus;
    }
    if (filter.fulfillmentType) {
      where.fulfillmentType = filter.fulfillmentType;
    }
    if (filter.q && filter.q.length > 0) {
      const q = filter.q;
      where.OR = [
        { orderNumber: { contains: q, mode: "insensitive" } },
        { customerName: { contains: q, mode: "insensitive" } },
        { customerPhone: { contains: q, mode: "insensitive" } },
        { transactionId: { contains: q, mode: "insensitive" } },
      ];
    }

    const [total, rows] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
        include: {
          items: {
            select: {
              productTitle: true,
              variantName: true,
              sku: true,
              unitPricePkr: true,
              quantity: true,
              lineTotalPkr: true,
            },
          },
        },
      }),
    ]);

    return {
      items: rows.map((row) => OrderService.mapAdminOrder(row)),
      total,
      page: filter.page,
      totalPages: Math.max(1, Math.ceil(total / filter.limit)),
    };
  }

  public static async getAdminOrderById(
    id: string,
  ): Promise<AdminOrderDTO | null> {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          select: {
            productTitle: true,
            variantName: true,
            sku: true,
            unitPricePkr: true,
            quantity: true,
            lineTotalPkr: true,
          },
        },
      },
    });

    return order ? OrderService.mapAdminOrder(order) : null;
  }

  public static async verifyOrderPayment(
    orderId: string,
    rawInput: VerifyPaymentInput,
    actor: ServiceActor,
  ): Promise<AdminOrderDTO> {
    const data = verifyPaymentSchema.parse(rawInput);

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: orderId },
      });

      if (!existing) {
        throw new OrderDomainError(404, "NOT_FOUND", "Order not found.");
      }

      if (existing.paymentMethod === "COD") {
        throw new OrderDomainError(
          409,
          "INVALID_STATE_TRANSITION",
          "Cash on Delivery orders do not require digital payment receipt verification.",
        );
      }

      const order = await tx.order.update({
        where: { id: orderId },
        data: { paymentStatus: data.decision },
        include: {
          items: {
            select: {
              productTitle: true,
              variantName: true,
              sku: true,
              unitPricePkr: true,
              quantity: true,
              lineTotalPkr: true,
            },
          },
        },
      });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action:
            data.decision === "VERIFIED"
              ? "ORDER_PAYMENT_VERIFIED"
              : "ORDER_PAYMENT_REJECTED",
          entityType: "Order",
          entityId: order.id,
          summary: `${data.decision === "VERIFIED" ? "Verified" : "Rejected"} ${order.paymentMethod} payment for ${order.orderNumber}${data.note ? ` — ${data.note}` : ""}`,
          metadata: {
            orderNumber: order.orderNumber,
            paymentMethod: order.paymentMethod,
            decision: data.decision,
            note: data.note ?? null,
          },
        },
        tx,
      );

      return order;
    });

    return OrderService.mapAdminOrder(updated);
  }

  public static async updateOrderStatus(
    orderId: string,
    rawInput: UpdateOrderStatusInput,
    actor: ServiceActor,
  ): Promise<AdminOrderDTO> {
    const data = updateOrderStatusSchema.parse(rawInput);

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: orderId },
        include: {
          items: {
            select: {
              variantId: true,
              productId: true,
              quantity: true,
            },
          },
        },
      });

      if (!existing) {
        throw new OrderDomainError(404, "NOT_FOUND", "Order not found.");
      }

      if (existing.status === data.nextStatus) {
        throw new OrderDomainError(
          409,
          "INVALID_STATE_TRANSITION",
          `Order ${existing.orderNumber} is already in ${existing.status} state.`,
        );
      }

      const allowedNext = ALLOWED_ORDER_TRANSITIONS[existing.status];
      if (!allowedNext.includes(data.nextStatus)) {
        throw new OrderDomainError(
          409,
          "INVALID_STATE_TRANSITION",
          `Cannot transition order ${existing.orderNumber} from ${existing.status} to ${data.nextStatus}.`,
        );
      }

      if (
        (data.nextStatus === "CONFIRMED" ||
          data.nextStatus === "PACKED" ||
          data.nextStatus === "DISPATCHED") &&
        existing.paymentMethod !== "COD" &&
        existing.paymentStatus !== "VERIFIED"
      ) {
        throw new OrderDomainError(
          409,
          "INVALID_STATE_TRANSITION",
          existing.paymentStatus === "REJECTED"
            ? "Cannot confirm or dispatch an order whose digital payment receipt was rejected."
            : "Digital payment must be verified by an admin before confirming or dispatching this order.",
        );
      }

      const conditionalUpdate = await tx.order.updateMany({
        where: { id: orderId, status: existing.status },
        data: { status: data.nextStatus },
      });

      if (conditionalUpdate.count !== 1) {
        throw new OrderDomainError(
          409,
          "INVALID_STATE_TRANSITION",
          "Order status changed concurrently; please refresh and retry.",
        );
      }

      let restoredUnits = 0;
      if (
        data.nextStatus === "CANCELLED" &&
        STOCK_RESTORABLE_STATUSES.has(existing.status)
      ) {
        for (const item of existing.items) {
          if (item.variantId) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity } },
            });
            restoredUnits += item.quantity;
          }
        }
      }

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action:
            data.nextStatus === "CANCELLED"
              ? "ORDER_CANCELLED"
              : "ORDER_STATUS_UPDATED",
          entityType: "Order",
          entityId: existing.id,
          summary: `Transitioned ${existing.orderNumber} from ${existing.status} to ${data.nextStatus}${restoredUnits > 0 ? ` (restored ${restoredUnits} unit(s) to stock)` : ""}`,
          metadata: {
            orderNumber: existing.orderNumber,
            previousStatus: existing.status,
            nextStatus: data.nextStatus,
            restoredUnits,
          },
        },
        tx,
      );

      return tx.order.findUniqueOrThrow({
        where: { id: orderId },
        include: {
          items: {
            select: {
              productTitle: true,
              variantName: true,
              sku: true,
              unitPricePkr: true,
              quantity: true,
              lineTotalPkr: true,
            },
          },
        },
      });
    });

    return OrderService.mapAdminOrder(updated);
  }
}
