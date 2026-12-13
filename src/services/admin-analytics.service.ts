import type {
  FulfillmentType,
  OrderStatus,
  PaymentMethod,
  PaymentVerificationStatus,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { AdminRole } from "@/lib/jwt";

export interface DashboardRecentOrderDTO {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  fulfillmentType: FulfillmentType;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentVerificationStatus;
  status: OrderStatus;
  totalPkr: number;
  createdAt: string;
}

export interface LowStockVariantDTO {
  variantId: string;
  productId: string;
  productTitle: string;
  productSlug: string;
  variantName: string;
  sku: string;
  stock: number;
  lowStockThreshold: number;
  pricePkr: number;
}

export interface AdminDashboardSummaryDTO {
  totalRevenuePkr: number;
  totalOrders: number;
  pendingCodOrders: number;
  pendingPaymentVerifications: number;
  lowStockCount: number;
  totalActiveProducts: number;
  recentOrders: DashboardRecentOrderDTO[];
  lowStockVariants: LowStockVariantDTO[];
}

export class AdminAnalyticsService {
  public static async getDashboardSummary(
    role: AdminRole = "SUPER_ADMIN",
  ): Promise<AdminDashboardSummaryDTO> {
    const canViewOrders = role === "SUPER_ADMIN" || role === "ORDER_MANAGER";
    const canViewCatalog = role === "SUPER_ADMIN" || role === "CATALOG_MANAGER";

    const [
      revenueAgg,
      totalOrders,
      pendingCodOrders,
      pendingPaymentVerifications,
      totalActiveProducts,
      recentOrderRows,
      candidateLowStockVariants,
    ] = await Promise.all([
      canViewOrders
        ? prisma.order.aggregate({
            where: { status: { not: "CANCELLED" } },
            _sum: { totalPkr: true },
          })
        : Promise.resolve({ _sum: { totalPkr: 0 } }),
      canViewOrders ? prisma.order.count() : Promise.resolve(0),
      canViewOrders
        ? prisma.order.count({
            where: { paymentMethod: "COD", status: "PENDING" },
          })
        : Promise.resolve(0),
      canViewOrders
        ? prisma.order.count({
            where: {
              paymentStatus: "PENDING_VERIFICATION",
              status: { not: "CANCELLED" },
            },
          })
        : Promise.resolve(0),
      canViewCatalog
        ? prisma.product.count({ where: { status: "PUBLISHED" } })
        : Promise.resolve(0),
      canViewOrders
        ? prisma.order.findMany({
            orderBy: { createdAt: "desc" },
            take: 8,
            select: {
              id: true,
              orderNumber: true,
              customerName: true,
              customerPhone: true,
              fulfillmentType: true,
              paymentMethod: true,
              paymentStatus: true,
              status: true,
              totalPkr: true,
              createdAt: true,
            },
          })
        : Promise.resolve([]),
      canViewCatalog
        ? prisma.productVariant.findMany({
            where: {
              isActive: true,
              product: { status: { not: "ARCHIVED" } },
            },
            orderBy: { stock: "asc" },
            select: {
              id: true,
              sku: true,
              name: true,
              stock: true,
              lowStockThreshold: true,
              pricePkr: true,
              product: {
                select: {
                  id: true,
                  title: true,
                  slug: true,
                },
              },
            },
          })
        : Promise.resolve([]),
    ]);

    const lowStockMatches = candidateLowStockVariants.filter(
      (variant) => variant.stock <= variant.lowStockThreshold,
    );

    return {
      totalRevenuePkr: revenueAgg._sum.totalPkr ?? 0,
      totalOrders,
      pendingCodOrders,
      pendingPaymentVerifications,
      lowStockCount: lowStockMatches.length,
      totalActiveProducts,
      recentOrders: recentOrderRows.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        fulfillmentType: order.fulfillmentType,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        status: order.status,
        totalPkr: order.totalPkr,
        createdAt: order.createdAt.toISOString(),
      })),
      lowStockVariants: lowStockMatches.slice(0, 10).map((variant) => ({
        variantId: variant.id,
        productId: variant.product.id,
        productTitle: variant.product.title,
        productSlug: variant.product.slug,
        variantName: variant.name,
        sku: variant.sku,
        stock: variant.stock,
        lowStockThreshold: variant.lowStockThreshold,
        pricePkr: variant.pricePkr,
      })),
    };
  }
}
