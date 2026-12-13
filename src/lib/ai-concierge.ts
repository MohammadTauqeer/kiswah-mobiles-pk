import { z } from "zod";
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

export interface ConciergeQuickPrompt {
  id: string;
  label: string;
  prompt: string;
}

export const AI_CONCIERGE_QUICK_PROMPTS: readonly ConciergeQuickPrompt[] = [
  {
    id: "best-smartphones",
    label: "Best smartphones in stock",
    prompt: "Best smartphones in stock",
  },
  {
    id: "gan-chargers-under-6000",
    label: "Fast GaN chargers under Rs. 6,000",
    prompt: "Fast GaN chargers under Rs. 6,000",
  },
  {
    id: "karachi-delivery-pickup",
    label: "Karachi delivery & pickup info",
    prompt: "Karachi delivery & pickup info",
  },
  {
    id: "track-order-ksw",
    label: "Track order KSW-...",
    prompt: "Track order KSW-...",
  },
] as const;

export const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z
    .string()
    .trim()
    .min(1, "Message cannot be empty.")
    .max(1000, "Message must be 1000 characters or fewer."),
});

export const chatRequestSchema = z
  .object({
    messages: z
      .array(chatMessageSchema)
      .min(1, "At least one chat message is required.")
      .max(20, "Conversation window is limited to 20 messages."),
  })
  .superRefine((data, ctx) => {
    const lastMessage = data.messages[data.messages.length - 1];
    if (lastMessage && lastMessage.role !== "user") {
      ctx.addIssue({
        code: "custom",
        path: ["messages"],
        message: "The latest message in the conversation must be from the user.",
      });
    }
  });

export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
export type ChatRequestInput = z.infer<typeof chatRequestSchema>;

export interface ConciergeProductCard {
  id: string;
  title: string;
  slug: string;
  brandName: string;
  categoryName: string;
  pricePkr: number;
  compareAtPricePkr: number | null;
  totalStock: number;
  isPtaApproved: boolean;
  primaryImageUrl: string;
  warrantyInfo: string;
  variantsSummary?: Array<{
    name: string;
    pricePkr: number;
    stock: number;
  }>;
}

export interface ConciergeChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: ConciergeProductCard[];
  createdAt: string;
}

export interface ConciergeChatResponse {
  reply: string;
  products: ConciergeProductCard[];
  mode: "gemini" | "fallback";
  toolsUsed: string[];
}

export const CONCIERGE_WELCOME_MESSAGE =
  `Assalam-o-Alaikum! Welcome to Kiswah-Mobiles.PK. Ask me in English or Roman Urdu about in-stock PTA-approved phones, fast GaN chargers, PKR prices, flat Rs. ${DEFAULT_KARACHI_DELIVERY_FEE_PKR} Karachi delivery, Rs. ${STORE_PICKUP_FEE_PKR} Korangi Crossing pickup, or your KSW- order status.`;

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
