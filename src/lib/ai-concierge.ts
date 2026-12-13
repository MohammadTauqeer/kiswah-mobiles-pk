import {
  DEFAULT_KARACHI_DELIVERY_FEE_PKR,
  STORE_PICKUP_FEE_PKR,
} from "@/lib/karachi-zones";

export type ConciergeActionIcon = "map-pin" | "credit-card" | "package-search";

export interface ConciergeQuickAction {
  id: string;
  label: string;
  summary: string;
  href: "/contact" | "/faqs" | "/track-order";
  icon: ConciergeActionIcon;
}

export const AI_CONCIERGE_QUICK_ACTIONS: readonly ConciergeQuickAction[] = [
  {
    id: "karachi-delivery-pickup",
    label: "Karachi Delivery & Pickup",
    summary: `Flat Rs. ${DEFAULT_KARACHI_DELIVERY_FEE_PKR} Karachi • Rs. ${STORE_PICKUP_FEE_PKR} Korangi Pickup`,
    href: "/contact",
    icon: "map-pin",
  },
  {
    id: "payment-methods",
    label: "Payment Methods",
    summary: "COD, Bank Transfer, Raast, Easypaisa & JazzCash",
    href: "/faqs",
    icon: "credit-card",
  },
  {
    id: "track-my-order",
    label: "Track My Order",
    summary: "Check live order status with your KSW-2026 ID",
    href: "/track-order",
    icon: "package-search",
  },
] as const;

/**
 * Checks whether the current pathname corresponds to a Product Detail Page
 * where StickyMobilePdpBar is rendered on mobile viewports.
 */
export function isProductDetailPath(pathname: string | null): boolean {
  if (!pathname) {
    return false;
  }
  return /^\/products\/[^/]+$/.test(pathname);
}
