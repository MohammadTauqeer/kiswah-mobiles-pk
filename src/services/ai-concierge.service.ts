import {
  GoogleGenAI,
  Type,
  type Content,
  type FunctionCall,
  type FunctionDeclaration,
  type GenerateContentParameters,
  type GenerateContentResponse,
  type Part,
} from "@google/genai";
import {
  type ChatMessageInput,
  type ConciergeChatResponse,
  type ConciergeProductCard,
} from "@/lib/ai-concierge";
import { formatPkr } from "@/lib/currency";
import {
  DEFAULT_KARACHI_DELIVERY_FEE_PKR,
  DEFAULT_KARACHI_ZONES,
  SHOP_ADDRESS,
  SHOP_NAME,
  STORE_PICKUP_FEE_PKR,
} from "@/lib/karachi-zones";
import { formatPaymentMethodLabel } from "@/lib/payment-accounts";
import { createInMemoryRateLimiter } from "@/lib/rate-limit";
import { pakistaniPhoneRegex } from "@/schemas/auth.schema";
import { OrderService } from "@/services/order.service";
import {
  ProductService,
  type ProductSummaryDTO,
} from "@/services/product.service";

export const CONCIERGE_GEMINI_MODEL = "gemini-2.5-flash" as const;
const MAX_TOOL_ITERATIONS = 4;
const CHAT_RATE_LIMIT_WINDOW_MS = 60_000;
const CHAT_RATE_LIMIT_MAX_REQUESTS = 20;

export const chatIpRateLimiter = createInMemoryRateLimiter({
  windowMs: CHAT_RATE_LIMIT_WINDOW_MS,
  maxRequests: CHAT_RATE_LIMIT_MAX_REQUESTS,
});

const CATEGORY_SLUG_ALIASES: Record<string, string> = {
  smartphones: "smartphones",
  smartphone: "smartphones",
  phones: "smartphones",
  phone: "smartphones",
  mobiles: "smartphones",
  mobile: "smartphones",
  "earbuds-audio": "earbuds-audio",
  earbuds: "earbuds-audio",
  audio: "earbuds-audio",
  headphones: "earbuds-audio",
  "fast-chargers-cables": "fast-chargers-cables",
  chargers: "fast-chargers-cables",
  charger: "fast-chargers-cables",
  "chargers-cables": "fast-chargers-cables",
  cables: "fast-chargers-cables",
  gan: "fast-chargers-cables",
  "power-banks": "power-banks",
  powerbank: "power-banks",
  powerbanks: "power-banks",
  smartwatches: "smartwatches",
  smartwatch: "smartwatches",
  watches: "smartwatches",
  watch: "smartwatches",
  "cases-protectors": "cases-protectors",
  cases: "cases-protectors",
  case: "cases-protectors",
  protectors: "cases-protectors",
};

const STOP_WORDS = new Set([
  "best",
  "top",
  "good",
  "cheap",
  "cheapest",
  "in",
  "stock",
  "under",
  "below",
  "rs",
  "pkr",
  "for",
  "with",
  "show",
  "me",
  "find",
  "looking",
  "need",
  "want",
  "any",
  "the",
  "a",
  "an",
  "and",
  "or",
  "available",
  "price",
  "prices",
  "please",
  "chahiye",
  "hai",
  "hain",
  "ka",
  "ki",
  "ke",
  "kya",
  "mein",
  "se",
  "kam",
]);

export interface GeminiModelsClient {
  generateContent(
    params: GenerateContentParameters,
  ): Promise<GenerateContentResponse>;
}

export interface GeminiClientLike {
  models: GeminiModelsClient;
}

export interface SearchProductsToolArgs {
  query?: string;
  categorySlug?: string;
  brandSlug?: string;
  minPricePkr?: number;
  maxPricePkr?: number;
  inStockOnly?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "best_selling";
  limit?: number;
}

export interface SearchProductsToolOutput {
  totalMatched: number;
  products: Array<
    ConciergeProductCard & {
      shortDescription: string;
      url: string;
    }
  >;
}

export interface TrackOrderToolArgs {
  orderNumber: string;
  phone?: string;
}

export interface TrackOrderToolOutput {
  found: boolean;
  reason?: "INVALID_FORMAT" | "NOT_FOUND";
  message?: string;
  order?: {
    orderNumber: string;
    status: string;
    paymentMethod: string;
    paymentMethodLabel: string;
    paymentStatus: string;
    fulfillmentType: string;
    karachiZone: string | null;
    pickupAddress: string | null;
    totalPkr: number;
    formattedTotal: string;
    items: Array<{
      productTitle: string;
      variantName: string;
      quantity: number;
    }>;
    createdAt: string;
    updatedAt: string;
  };
}

export function buildConciergeSystemInstruction(): string {
  return [
    `You are the official AI Shopping & Support Concierge for ${SHOP_NAME}, a 100% original electronics and mobile accessories store in Karachi, Pakistan.`,
    `Language: Fluent in English and Roman Urdu. Match the customer's language naturally (reply in English for English queries, or warm, clear Roman Urdu when the customer writes in Roman Urdu).`,
    `Store facts & policies (always follow strictly):`,
    `- Physical Store & Pickup Address: ${SHOP_ADDRESS}.`,
    `- Delivery & Pickup Policy: Strict Karachi-only local delivery at a flat Rs. ${DEFAULT_KARACHI_DELIVERY_FEE_PKR} across supported Karachi zones (no nationwide shipping outside Karachi and no free-delivery waivers). Store Pickup at our Korangi Crossing shop is always Rs. ${STORE_PICKUP_FEE_PKR} (free).`,
    `- Supported Karachi Zones include: ${DEFAULT_KARACHI_ZONES.slice(0, 10).join(", ")}, and more listed at checkout.`,
    `- Payment Methods (4 options):`,
    `  1) Cash on Delivery (COD) — pay cash upon Karachi delivery or at ${SHOP_ADDRESS}.`,
    `  2) Easypaisa Direct Transfer`,
    `  3) JazzCash Direct Transfer`,
    `  4) Bank Transfer / Raast`,
    `  Note: Digital payments require a Transaction ID / TID or receipt screenshot and start in PENDING / PENDING_VERIFICATION until verified by an admin before dispatch.`,
    `- Catalog & Authenticity: All items are 100% original & sealed with official warranty; PTA-approved smartphones are clearly marked.`,
    `- Catalog category slugs: smartphones, earbuds-audio, fast-chargers-cables, power-banks, smartwatches, cases-protectors.`,
    `Tool rules:`,
    `- ALWAYS call search_products before quoting product availability, variants, or PKR prices. Never guess or fabricate products, prices, or stock.`,
    `- ALWAYS call track_order when a customer asks about a specific KSW-YYYY-XXXX order number. If they only say "Track order KSW-..." without the digits, politely ask for their full Order ID (e.g. KSW-2026-0001) or direct them to /track-order.`,
    `- Keep responses concise, friendly, and easy to scan inside a compact mobile/desktop chat drawer (typically 2-5 sentences). Format PKR amounts as "Rs. X,XXX".`,
  ].join("\n");
}

export const CONCIERGE_FUNCTION_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: "search_products",
    description:
      "Search Kiswah-Mobiles.PK's live catalog for published products, active variants, PKR prices, and live stock availability.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description:
            "Search keywords such as brand, model, or accessory type (e.g. 'Samsung', 'GaN', 'iPhone', 'earbuds').",
        },
        categorySlug: {
          type: Type.STRING,
          description:
            "Optional category slug: 'smartphones', 'earbuds-audio', 'fast-chargers-cables', 'power-banks', 'smartwatches', or 'cases-protectors'.",
        },
        brandSlug: {
          type: Type.STRING,
          description:
            "Optional lowercase brand slug (e.g. 'samsung', 'apple', 'anker', 'xiaomi', 'joyroom').",
        },
        minPricePkr: {
          type: Type.INTEGER,
          description: "Optional minimum price in PKR.",
        },
        maxPricePkr: {
          type: Type.INTEGER,
          description: "Optional maximum price in PKR (e.g. 6000).",
        },
        inStockOnly: {
          type: Type.BOOLEAN,
          description:
            "If true, only return products with available stock > 0.",
        },
        sort: {
          type: Type.STRING,
          description:
            "Sort order: 'newest', 'price_asc', 'price_desc', or 'best_selling'.",
        },
        limit: {
          type: Type.INTEGER,
          description: "Maximum number of products to return (1 to 6).",
        },
      },
    },
  },
  {
    name: "track_order",
    description:
      "Look up live order status, payment verification status, fulfillment mode, and item summary by Kiswah-Mobiles.PK Order ID (KSW-YYYY-XXXX).",
    parameters: {
      type: Type.OBJECT,
      properties: {
        orderNumber: {
          type: Type.STRING,
          description: "Order number in KSW-YYYY-XXXX format (e.g. KSW-2026-0001).",
        },
        phone: {
          type: Type.STRING,
          description:
            "Optional Pakistani mobile number used at checkout (e.g. 03001234567).",
        },
      },
      required: ["orderNumber"],
    },
  },
];

function normalizeCategorySlug(raw?: string): string | undefined {
  if (!raw) {
    return undefined;
  }
  const normalized = raw.trim().toLowerCase().replace(/\s+/g, "-");
  return CATEGORY_SLUG_ALIASES[normalized] ?? normalized;
}

function normalizeSort(
  raw?: string,
): "newest" | "price_asc" | "price_desc" | "best_selling" {
  if (
    raw === "newest" ||
    raw === "price_asc" ||
    raw === "price_desc" ||
    raw === "best_selling"
  ) {
    return raw;
  }
  return "best_selling";
}

function toConciergeCard(
  summary: ProductSummaryDTO,
  variantsSummary?: Array<{ name: string; pricePkr: number; stock: number }>,
): ConciergeProductCard {
  return {
    id: summary.id,
    title: summary.title,
    slug: summary.slug,
    brandName: summary.brand.name,
    categoryName: summary.category.name,
    pricePkr: summary.pricePkr,
    compareAtPricePkr: summary.compareAtPricePkr,
    totalStock: summary.totalStock,
    isPtaApproved: summary.isPtaApproved,
    primaryImageUrl: summary.primaryImageUrl,
    warrantyInfo: summary.warrantyInfo,
    variantsSummary,
  };
}

export async function executeSearchProductsTool(
  rawArgs: SearchProductsToolArgs = {},
): Promise<SearchProductsToolOutput> {
  const limit = Math.min(6, Math.max(1, Math.round(rawArgs.limit ?? 4)));
  const category = normalizeCategorySlug(rawArgs.categorySlug);
  const brand = rawArgs.brandSlug?.trim().toLowerCase() || undefined;
  const queryText = rawArgs.query?.trim() || undefined;
  const sort = normalizeSort(rawArgs.sort);
  const minPrice =
    typeof rawArgs.minPricePkr === "number" && rawArgs.minPricePkr >= 0
      ? Math.round(rawArgs.minPricePkr)
      : undefined;
  const maxPrice =
    typeof rawArgs.maxPricePkr === "number" && rawArgs.maxPricePkr >= 1
      ? Math.round(rawArgs.maxPricePkr)
      : undefined;
  const inStock = rawArgs.inStockOnly === true ? true : undefined;

  let result = await ProductService.searchProducts({
    q: queryText,
    category,
    brand,
    minPrice,
    maxPrice,
    inStock,
    sort,
    page: 1,
    limit,
  });

  // Fallback broadening if strict category + multi-word query yields 0 results
  if (result.items.length === 0 && queryText) {
    const tokens = queryText
      .split(/\s+/)
      .map((t) => t.replace(/[^a-zA-Z0-9-]/g, ""))
      .filter((t) => t.length >= 2 && !STOP_WORDS.has(t.toLowerCase()));

    if (category) {
      result = await ProductService.searchProducts({
        q: tokens[0] ?? queryText,
        minPrice,
        maxPrice,
        inStock,
        sort,
        page: 1,
        limit,
      });
    }

    if (result.items.length === 0 && tokens.length > 0) {
      for (const token of tokens) {
        const candidate = await ProductService.searchProducts({
          q: token,
          minPrice,
          maxPrice,
          inStock,
          sort,
          page: 1,
          limit,
        });
        if (candidate.items.length > 0) {
          result = candidate;
          break;
        }
      }
    }
  }

  // If category filter returned 0 with maxPrice, retry category without query
  if (result.items.length === 0 && category && queryText) {
    result = await ProductService.searchProducts({
      category,
      minPrice,
      maxPrice,
      inStock,
      sort,
      page: 1,
      limit,
    });
  }

  const enrichedProducts = await Promise.all(
    result.items.slice(0, limit).map(async (item) => {
      let variantsSummary:
        | Array<{ name: string; pricePkr: number; stock: number }>
        | undefined;
      try {
        const detail = await ProductService.getProductBySlug(item.slug);
        if (detail && detail.variants.length > 0) {
          variantsSummary = detail.variants.slice(0, 4).map((v) => ({
            name: v.name,
            pricePkr: v.pricePkr,
            stock: v.stock,
          }));
        }
      } catch {
        // Summary card remains usable even if detail lookup fails
      }

      const card = toConciergeCard(item, variantsSummary);
      return {
        ...card,
        shortDescription: item.shortDescription,
        url: `/products/${item.slug}`,
      };
    }),
  );

  return {
    totalMatched: result.total,
    products: enrichedProducts,
  };
}

export async function executeTrackOrderTool(
  rawArgs: TrackOrderToolArgs,
): Promise<TrackOrderToolOutput> {
  const normalizedOrderNumber = (rawArgs.orderNumber ?? "").trim().toUpperCase();
  if (!/^KSW-\d{4}-\d{4,}$/.test(normalizedOrderNumber)) {
    return {
      found: false,
      reason: "INVALID_FORMAT",
      message:
        "Please provide a valid Order ID in KSW-2026-0001 format so I can look up its live status.",
    };
  }

  const trimmedPhone = rawArgs.phone?.trim();
  const orderRecord =
    trimmedPhone && pakistaniPhoneRegex.test(trimmedPhone)
      ? await OrderService.trackOrder({
          orderNumber: normalizedOrderNumber,
          phone: trimmedPhone,
        })
      : await OrderService.getOrderConfirmation(normalizedOrderNumber);

  if (!orderRecord) {
    return {
      found: false,
      reason: "NOT_FOUND",
      message: `No order matching ${normalizedOrderNumber} was found. Please verify the Order ID or visit /track-order with your checkout mobile number.`,
    };
  }

  return {
    found: true,
    order: {
      orderNumber: orderRecord.orderNumber,
      status: orderRecord.status,
      paymentMethod: orderRecord.paymentMethod,
      paymentMethodLabel: formatPaymentMethodLabel(orderRecord.paymentMethod),
      paymentStatus: orderRecord.paymentStatus,
      fulfillmentType: orderRecord.fulfillmentType,
      karachiZone: orderRecord.karachiZone,
      pickupAddress:
        orderRecord.fulfillmentType === "STORE_PICKUP"
          ? orderRecord.shopAddress
          : null,
      totalPkr: orderRecord.totalPkr,
      formattedTotal: formatPkr(orderRecord.totalPkr),
      items: orderRecord.items.map((item) => ({
        productTitle: item.productTitle,
        variantName: item.variantName,
        quantity: item.quantity,
      })),
      createdAt: orderRecord.createdAt,
      updatedAt: orderRecord.updatedAt,
    },
  };
}

function isRomanUrduQuery(text: string): boolean {
  return /\b(salam|assalam|aoa|kya|kitne|kitna|chahiye|milega|milay|bhai|batao|bataen|order\s*kahan|pohancha|karachi\s*mein|paisay|raast\s*pe)\b/i.test(
    text,
  );
}

function extractBudgetPkr(text: string): number | undefined {
  const match = text.match(
    /(?:under|below|less than|max|within|tak|se kam)\s*(?:rs\.?|pkr)?\s*([\d,]{3,9})/i,
  );
  if (!match?.[1]) {
    return undefined;
  }
  const parsed = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function inferOfflineSearchArgs(latestText: string): SearchProductsToolArgs {
  const lower = latestText.toLowerCase();
  const maxPricePkr = extractBudgetPkr(latestText);
  let categorySlug: string | undefined;

  if (/\b(smartphone|smartphones|phone|phones|mobile|mobiles)\b/.test(lower)) {
    categorySlug = "smartphones";
  } else if (/\b(charger|chargers|gan|adapter|cable|cables)\b/.test(lower)) {
    categorySlug = "fast-chargers-cables";
  } else if (/\b(earbud|earbuds|airpods|audio|headphone|speaker)\b/.test(lower)) {
    categorySlug = "earbuds-audio";
  } else if (/\b(power\s*bank|powerbank|mah)\b/.test(lower)) {
    categorySlug = "power-banks";
  } else if (/\b(smartwatch|smartwatches|watch|watches)\b/.test(lower)) {
    categorySlug = "smartwatches";
  } else if (/\b(case|cases|cover|protector|tempered)\b/.test(lower)) {
    categorySlug = "cases-protectors";
  }

  let query: string | undefined;
  if (lower.includes("gan")) {
    query = "GaN";
  } else if (!categorySlug) {
    const tokens = latestText
      .replace(/[^\w\s-]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !STOP_WORDS.has(t.toLowerCase()));
    if (tokens.length > 0) {
      query = tokens.slice(0, 3).join(" ");
    }
  }

  return {
    query,
    categorySlug,
    maxPricePkr,
    inStockOnly: /\b(in\s*stock|available|stock|best)\b/.test(lower)
      ? true
      : undefined,
    sort: maxPricePkr ? "price_asc" : "best_selling",
    limit: 4,
  };
}

export async function runOfflineFallback(
  messages: readonly ChatMessageInput[],
): Promise<ConciergeChatResponse> {
  const latestUser =
    [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const lower = latestUser.toLowerCase();
  const romanUrdu = isRomanUrduQuery(latestUser);
  const toolsUsed: string[] = [];

  // 1. Order tracking with an explicit KSW-YYYY-XXXX ID
  const orderIdMatch = latestUser.match(/\bKSW-\d{4}-\d{4,}\b/i);
  if (orderIdMatch) {
    const phoneMatch = latestUser.match(/(?:\+92|0)3\d{9}/);
    const tracking = await executeTrackOrderTool({
      orderNumber: orderIdMatch[0],
      phone: phoneMatch?.[0],
    });
    toolsUsed.push("track_order");

    if (tracking.found && tracking.order) {
      const o = tracking.order;
      const itemsText = o.items
        .map((i) => `${i.productTitle} (${i.variantName}) x${i.quantity}`)
        .join(", ");
      const fulfillmentNote =
        o.fulfillmentType === "STORE_PICKUP"
          ? `Store Pickup at ${o.pickupAddress ?? SHOP_ADDRESS}`
          : `Karachi Delivery${o.karachiZone ? ` (${o.karachiZone})` : ""}`;

      return {
        reply: romanUrdu
          ? `Order ${o.orderNumber} ka current status **${o.status}** hai (Payment: ${o.paymentMethodLabel} — ${o.paymentStatus}). Fulfillment: ${fulfillmentNote}. Total: ${o.formattedTotal}. Items: ${itemsText}. Full details ke liye /track-order par apna phone number verify karein.`
          : `Order **${o.orderNumber}** is currently **${o.status}** (Payment: ${o.paymentMethodLabel} — ${o.paymentStatus}). Fulfillment: ${fulfillmentNote}. Total: **${o.formattedTotal}**. Items: ${itemsText}. For full address & receipt details, verify with your phone on /track-order.`,
        products: [],
        mode: "fallback",
        toolsUsed,
      };
    }

    return {
      reply:
        tracking.message ??
        `We couldn't find ${orderIdMatch[0].toUpperCase()}. Please double-check your Order ID or visit /track-order.`,
      products: [],
      mode: "fallback",
      toolsUsed,
    };
  }

  // 2. Order tracking request without full KSW-YYYY-XXXX ID
  if (/\b(track|order|ksw)\b/.test(lower)) {
    return {
      reply: romanUrdu
        ? `Apna order check karne ke liye poora Order ID \`KSW-2026-XXXX\` format mein bhejein (maslan \`KSW-2026-0001\`), ya /track-order page par Order ID aur mobile number enter karein.`
        : `Please share your full Order ID in \`KSW-2026-XXXX\` format (for example, \`KSW-2026-0001\`) and I'll look up its live status right here—or visit /track-order with your checkout mobile number.`,
      products: [],
      mode: "fallback",
      toolsUsed,
    };
  }

  // 3. Karachi delivery & Store Pickup info
  if (
    /\b(delivery|pickup|karachi|korangi|bhittai|address|shop|shipping|fee|zones?)\b/.test(
      lower,
    )
  ) {
    return {
      reply: romanUrdu
        ? `Kiswah-Mobiles.PK sirf Karachi ke andar flat **Rs. ${DEFAULT_KARACHI_DELIVERY_FEE_PKR}** par local delivery karta hai (out-of-city shipping available nahi hai). **Store Pickup bilkul FREE (Rs. ${STORE_PICKUP_FEE_PKR})** hai hamari shop par: ${SHOP_ADDRESS}.`
        : `We deliver exclusively within supported Karachi zones for a flat **Rs. ${DEFAULT_KARACHI_DELIVERY_FEE_PKR}** (no nationwide shipping outside Karachi). Prefer zero delivery fee? Choose **Rs. ${STORE_PICKUP_FEE_PKR} Store Pickup** at ${SHOP_ADDRESS}.`,
      products: [],
      mode: "fallback",
      toolsUsed,
    };
  }

  // 4. Payment methods
  if (
    /\b(payment|pay|cod|cash|easypaisa|jazzcash|bank|raast|tid|receipt)\b/.test(
      lower,
    )
  ) {
    return {
      reply: romanUrdu
        ? `Hum 4 payment methods accept karte hain: 1) **Cash on Delivery (COD)**, 2) **Easypaisa Direct Transfer**, 3) **JazzCash Direct Transfer**, aur 4) **Bank Transfer / Raast**. Digital transfers ke liye checkout par apna Transaction ID / TID ya receipt screenshot submit karein; admin verification ke baad dispatch hota hai.`
        : `We accept 4 Pakistani payment methods at checkout: 1) **Cash on Delivery (COD)**, 2) **Easypaisa Direct Transfer**, 3) **JazzCash Direct Transfer**, and 4) **Bank Transfer / Raast**. Digital transfers require a Transaction ID or optional receipt screenshot and are verified by an admin before dispatch.`,
      products: [],
      mode: "fallback",
      toolsUsed,
    };
  }

  // 5. Product search intent (smartphones, chargers, earbuds, budgets, etc.)
  const hasProductIntent =
    /\b(phone|smartphone|samsung|iphone|apple|xiaomi|redmi|anker|joyroom|audionic|charger|gan|cable|earbud|airpods|power\s*bank|powerbank|watch|smartwatch|case|protector|pta|price|stock|best|under|below|buy|recommend)\b/.test(
      lower,
    );

  if (hasProductIntent) {
    const searchArgs = inferOfflineSearchArgs(latestUser);
    const searchOut = await executeSearchProductsTool(searchArgs);
    toolsUsed.push("search_products");

    if (searchOut.products.length > 0) {
      const cards: ConciergeProductCard[] = searchOut.products.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        brandName: p.brandName,
        categoryName: p.categoryName,
        pricePkr: p.pricePkr,
        compareAtPricePkr: p.compareAtPricePkr,
        totalStock: p.totalStock,
        isPtaApproved: p.isPtaApproved,
        primaryImageUrl: p.primaryImageUrl,
        warrantyInfo: p.warrantyInfo,
        variantsSummary: p.variantsSummary,
      }));
      const highlights = cards
        .slice(0, 3)
        .map(
          (p) =>
            `${p.title} (${formatPkr(p.pricePkr)}, ${p.totalStock > 0 ? `${p.totalStock} in stock` : "Out of stock"})`,
        )
        .join(" • ");

      return {
        reply: romanUrdu
          ? `Yeh live options hamare catalog mein mojood hain: ${highlights}. Tap karke full specs aur variants dekhein!`
          : `Here are the top matching items from our live Karachi inventory: ${highlights}. Click any card below to inspect full specs and variants.`,
        products: cards,
        mode: "fallback",
        toolsUsed,
      };
    }

    return {
      reply: romanUrdu
        ? `Is filter ke mutabiq koi exact product nahi mila. Aap /products par poora catalog dekh sakte hain ya koi aur brand/budget try karein!`
        : `I couldn't find an exact in-stock match for that filter right now. Try browsing /products or ask for another brand or PKR budget.`,
      products: [],
      mode: "fallback",
      toolsUsed,
    };
  }

  // 6. General greeting / help
  return {
    reply: romanUrdu
      ? `Assalam-o-Alaikum! Main Kiswah-Mobiles.PK AI Concierge hoon. Aap mujh se original PTA-approved smartphones, GaN chargers, PKR prices, flat Rs. ${DEFAULT_KARACHI_DELIVERY_FEE_PKR} Karachi delivery, Rs. ${STORE_PICKUP_FEE_PKR} Korangi Crossing pickup, ya apne \`KSW-2026-XXXX\` order ka status pooch sakte hain.`
      : `Assalam-o-Alaikum! I'm the ${SHOP_NAME} AI Concierge. Ask me about in-stock smartphones, fast GaN chargers, live PKR prices, flat Rs. ${DEFAULT_KARACHI_DELIVERY_FEE_PKR} Karachi delivery, Rs. ${STORE_PICKUP_FEE_PKR} Store Pickup at ${SHOP_ADDRESS}, or share a \`KSW-2026-XXXX\` Order ID to track your order.`,
    products: [],
    mode: "fallback",
    toolsUsed,
  };
}

function toGeminiContents(messages: readonly ChatMessageInput[]): Content[] {
  return messages.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));
}

async function runSingleToolCall(
  fc: FunctionCall,
  collectedProducts: Map<string, ConciergeProductCard>,
  toolsUsed: string[],
): Promise<Part> {
  const name = fc.name ?? "";
  const args = (fc.args ?? {}) as Record<string, unknown>;

  if (name === "search_products") {
    toolsUsed.push("search_products");
    const output = await executeSearchProductsTool({
      query: typeof args.query === "string" ? args.query : undefined,
      categorySlug:
        typeof args.categorySlug === "string" ? args.categorySlug : undefined,
      brandSlug: typeof args.brandSlug === "string" ? args.brandSlug : undefined,
      minPricePkr:
        typeof args.minPricePkr === "number" ? args.minPricePkr : undefined,
      maxPricePkr:
        typeof args.maxPricePkr === "number" ? args.maxPricePkr : undefined,
      inStockOnly:
        typeof args.inStockOnly === "boolean" ? args.inStockOnly : undefined,
      sort:
        typeof args.sort === "string"
          ? (args.sort as SearchProductsToolArgs["sort"])
          : undefined,
      limit: typeof args.limit === "number" ? args.limit : undefined,
    });

    for (const p of output.products) {
      if (collectedProducts.size < 4 && !collectedProducts.has(p.id)) {
        collectedProducts.set(p.id, {
          id: p.id,
          title: p.title,
          slug: p.slug,
          brandName: p.brandName,
          categoryName: p.categoryName,
          pricePkr: p.pricePkr,
          compareAtPricePkr: p.compareAtPricePkr,
          totalStock: p.totalStock,
          isPtaApproved: p.isPtaApproved,
          primaryImageUrl: p.primaryImageUrl,
          warrantyInfo: p.warrantyInfo,
          variantsSummary: p.variantsSummary,
        });
      }
    }

    return {
      functionResponse: {
        id: fc.id,
        name,
        response: { output },
      },
    };
  }

  if (name === "track_order") {
    toolsUsed.push("track_order");
    const output = await executeTrackOrderTool({
      orderNumber:
        typeof args.orderNumber === "string" ? args.orderNumber : "",
      phone: typeof args.phone === "string" ? args.phone : undefined,
    });

    return {
      functionResponse: {
        id: fc.id,
        name,
        response: { output },
      },
    };
  }

  return {
    functionResponse: {
      id: fc.id,
      name,
      response: { error: `Unknown tool "${name}".` },
    },
  };
}

export class AiConciergeService {
  public static async chat(
    messages: readonly ChatMessageInput[],
    options: {
      apiKey?: string;
      client?: GeminiClientLike;
    } = {},
  ): Promise<ConciergeChatResponse> {
    const resolvedKey = (
      options.apiKey ??
      process.env.GEMINI_API_KEY ??
      ""
    ).trim();

    if (!options.client && resolvedKey.length === 0) {
      return runOfflineFallback(messages);
    }

    const client: GeminiClientLike =
      options.client ?? new GoogleGenAI({ apiKey: resolvedKey });
    const contents = toGeminiContents(messages);
    const collectedProducts = new Map<string, ConciergeProductCard>();
    const toolsUsed: string[] = [];

    try {
      for (let step = 0; step < MAX_TOOL_ITERATIONS; step += 1) {
        const response = await client.models.generateContent({
          model: CONCIERGE_GEMINI_MODEL,
          contents,
          config: {
            systemInstruction: buildConciergeSystemInstruction(),
            tools: [{ functionDeclarations: CONCIERGE_FUNCTION_DECLARATIONS }],
            temperature: 0.4,
            maxOutputTokens: 900,
          },
        });

        const functionCalls = response.functionCalls;
        if (functionCalls && functionCalls.length > 0) {
          const modelContent = response.candidates?.[0]?.content ?? {
            role: "model",
            parts: functionCalls.map((fc) => ({ functionCall: fc })),
          };
          contents.push(modelContent);

          const responseParts = await Promise.all(
            functionCalls.map((fc) =>
              runSingleToolCall(fc, collectedProducts, toolsUsed),
            ),
          );
          contents.push({
            role: "user",
            parts: responseParts,
          });
          continue;
        }

        const replyText = response.text?.trim();
        if (replyText && replyText.length > 0) {
          return {
            reply: replyText,
            products: Array.from(collectedProducts.values()),
            mode: "gemini",
            toolsUsed: Array.from(new Set(toolsUsed)),
          };
        }

        break;
      }
    } catch {
      // Gracefully fall back to live Prisma-backed offline store guidance
    }

    const fallback = await runOfflineFallback(messages);
    if (fallback.products.length === 0 && collectedProducts.size > 0) {
      return {
        ...fallback,
        products: Array.from(collectedProducts.values()),
      };
    }
    return fallback;
  }
}
