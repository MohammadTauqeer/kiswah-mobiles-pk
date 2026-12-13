"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

const CART_STORAGE_KEY = "ksw_cart_v1";

export interface CartItem {
  productId: string;
  productSlug: string;
  productTitle: string;
  variantId: string;
  variantName: string;
  sku: string;
  unitPricePkr: number;
  compareAtPricePkr: number | null;
  imageUrl: string;
  maxStock: number;
  quantity: number;
}

export interface AppliedCoupon {
  code: string;
  discountType: "PERCENTAGE" | "FIXED_PKR";
  discountValue: number;
  discountPkr: number;
}

interface StoredCartPayload {
  items: CartItem[];
  coupon: AppliedCoupon | null;
}

interface CartContextValue {
  items: CartItem[];
  coupon: AppliedCoupon | null;
  isHydrated: boolean;
  isDrawerOpen: boolean;
  isCouponLoading: boolean;
  itemCount: number;
  subtotalPkr: number;
  discountPkr: number;
  setDrawerOpen: (open: boolean) => void;
  addItem: (
    item: Omit<CartItem, "quantity">,
    quantity?: number,
    options?: { openDrawer?: boolean },
  ) => boolean;
  buyNow: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (variantId: string, nextQuantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => Promise<boolean>;
  clearCoupon: () => void;
}

const CartContext = React.createContext<CartContextValue | null>(null);

function isValidCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const v = value as Record<string, unknown>;
  return (
    typeof v.productId === "string" &&
    typeof v.productSlug === "string" &&
    typeof v.productTitle === "string" &&
    typeof v.variantId === "string" &&
    typeof v.variantName === "string" &&
    typeof v.sku === "string" &&
    typeof v.unitPricePkr === "number" &&
    typeof v.imageUrl === "string" &&
    typeof v.maxStock === "number" &&
    typeof v.quantity === "number" &&
    v.quantity > 0
  );
}

export function CartProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const router = useRouter();
  const [items, setItems] = React.useState<CartItem[]>([]);
  const [coupon, setCoupon] = React.useState<AppliedCoupon | null>(null);
  const [isHydrated, setIsHydrated] = React.useState(false);
  const [isDrawerOpen, setDrawerOpen] = React.useState(false);
  const [isCouponLoading, setIsCouponLoading] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (typeof parsed === "object" && parsed !== null) {
          const obj = parsed as Record<string, unknown>;
          if (Array.isArray(obj.items)) {
            setItems(obj.items.filter(isValidCartItem));
          }
          if (
            typeof obj.coupon === "object" &&
            obj.coupon !== null &&
            "code" in obj.coupon &&
            typeof obj.coupon.code === "string"
          ) {
            setCoupon(obj.coupon as AppliedCoupon);
          }
        }
      }
    } catch {
      // Ignore malformed localStorage state and reset cleanly
    } finally {
      setIsHydrated(true);
    }
  }, []);

  React.useEffect(() => {
    if (!isHydrated) {
      return;
    }
    try {
      const payload: StoredCartPayload = { items, coupon };
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, coupon, isHydrated]);

  const itemCount = React.useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotalPkr = React.useMemo(
    () => items.reduce((sum, item) => sum + item.unitPricePkr * item.quantity, 0),
    [items],
  );

  const discountPkr = React.useMemo(() => {
    if (!coupon || subtotalPkr <= 0) {
      return 0;
    }
    return Math.min(coupon.discountPkr, subtotalPkr);
  }, [coupon, subtotalPkr]);

  const addItem = React.useCallback(
    (
      incoming: Omit<CartItem, "quantity">,
      quantity = 1,
      options?: { openDrawer?: boolean },
    ): boolean => {
      if (incoming.maxStock <= 0) {
        toast.error("This variant is currently out of stock.");
        return false;
      }

      const safeQty = Math.max(1, Math.floor(quantity));
      let addedSuccessfully = true;
      let cappedAtMax = false;

      setItems((prev) => {
        const existingIndex = prev.findIndex(
          (i) => i.variantId === incoming.variantId,
        );
        if (existingIndex === -1) {
          const finalQty = Math.min(safeQty, incoming.maxStock);
          if (finalQty < safeQty) {
            cappedAtMax = true;
          }
          return [...prev, { ...incoming, quantity: finalQty }];
        }

        const existing = prev[existingIndex];
        if (!existing) {
          return prev;
        }
        if (existing.quantity >= incoming.maxStock) {
          addedSuccessfully = false;
          return prev;
        }

        const desired = existing.quantity + safeQty;
        const finalQty = Math.min(desired, incoming.maxStock);
        if (finalQty < desired) {
          cappedAtMax = true;
        }

        const next = [...prev];
        next[existingIndex] = {
          ...incoming,
          quantity: finalQty,
        };
        return next;
      });

      if (!addedSuccessfully) {
        toast.warning(
          `Maximum available stock (${incoming.maxStock}) is already in your cart.`,
        );
        if (options?.openDrawer !== false) {
          setDrawerOpen(true);
        }
        return false;
      }

      if (cappedAtMax) {
        toast.info(
          `Added to cart (capped at ${incoming.maxStock} available units).`,
        );
      } else {
        toast.success(`${incoming.productTitle} added to cart.`);
      }

      if (options?.openDrawer !== false) {
        setDrawerOpen(true);
      }
      return true;
    },
    [],
  );

  const buyNow = React.useCallback(
    (incoming: Omit<CartItem, "quantity">, quantity = 1): void => {
      const ok = addItem(incoming, quantity, { openDrawer: false });
      if (ok) {
        setDrawerOpen(false);
        router.push("/checkout");
      }
    },
    [addItem, router],
  );

  const updateQuantity = React.useCallback(
    (variantId: string, nextQuantity: number): void => {
      if (nextQuantity <= 0) {
        setItems((prev) => prev.filter((item) => item.variantId !== variantId));
        return;
      }

      setItems((prev) =>
        prev.map((item) => {
          if (item.variantId !== variantId) {
            return item;
          }
          const clamped = Math.min(Math.floor(nextQuantity), item.maxStock);
          if (nextQuantity > item.maxStock) {
            toast.warning(`Only ${item.maxStock} units available in stock.`);
          }
          return { ...item, quantity: Math.max(1, clamped) };
        }),
      );
    },
    [],
  );

  const removeItem = React.useCallback((variantId: string): void => {
    setItems((prev) => prev.filter((item) => item.variantId !== variantId));
    toast.info("Item removed from cart.");
  }, []);

  const clearCart = React.useCallback((): void => {
    setItems([]);
    setCoupon(null);
  }, []);

  const clearCoupon = React.useCallback((): void => {
    setCoupon(null);
    toast.info("Promo code removed.");
  }, []);

  const applyCoupon = React.useCallback(
    async (rawCode: string): Promise<boolean> => {
      const code = rawCode.trim().toUpperCase();
      if (!code) {
        toast.error("Please enter a promo code.");
        return false;
      }
      if (subtotalPkr <= 0) {
        toast.error("Add items to your cart before applying a promo code.");
        return false;
      }

      setIsCouponLoading(true);
      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, subtotalPkr }),
        });

        const data: unknown = await res.json();
        if (!res.ok) {
          const message =
            typeof data === "object" &&
            data !== null &&
            "message" in data &&
            typeof data.message === "string"
              ? data.message
              : "Promo code is not valid for this cart.";
          toast.error(message);
          return false;
        }

        if (
          typeof data === "object" &&
          data !== null &&
          "valid" in data &&
          data.valid === true
        ) {
          const payload = data as AppliedCoupon & { valid: true };
          setCoupon({
            code: payload.code,
            discountType: payload.discountType,
            discountValue: payload.discountValue,
            discountPkr: payload.discountPkr,
          });
          toast.success(`Promo code ${payload.code} applied!`);
          return true;
        }

        toast.error("Unable to apply promo code.");
        return false;
      } catch {
        toast.error("Network error validating promo code.");
        return false;
      } finally {
        setIsCouponLoading(false);
      }
    },
    [subtotalPkr],
  );

  const value = React.useMemo<CartContextValue>(
    () => ({
      items,
      coupon,
      isHydrated,
      isDrawerOpen,
      isCouponLoading,
      itemCount,
      subtotalPkr,
      discountPkr,
      setDrawerOpen,
      addItem,
      buyNow,
      updateQuantity,
      removeItem,
      clearCart,
      applyCoupon,
      clearCoupon,
    }),
    [
      items,
      coupon,
      isHydrated,
      isDrawerOpen,
      isCouponLoading,
      itemCount,
      subtotalPkr,
      discountPkr,
      addItem,
      buyNow,
      updateQuantity,
      removeItem,
      clearCart,
      applyCoupon,
      clearCoupon,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = React.useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return ctx;
}
