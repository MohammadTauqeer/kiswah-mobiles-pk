export interface SeedBanner {
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  mobileImageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export const SEED_BANNERS: readonly SeedBanner[] = [
  {
    title: "100% Original & PTA-Approved Flagships",
    subtitle:
      "Sealed Apple, Samsung, and Xiaomi smartphones & official audio backed by verified brand warranties.",
    ctaLabel: "Shop Smartphones",
    ctaHref: "/category/smartphones",
    imageUrl: "/seed-images/banner-flagship-tech.webp",
    mobileImageUrl: "/seed-images/category-smartphones.webp",
    sortOrder: 1,
    isActive: true,
  },
  {
    title: "GaN Fast Chargers & High-Capacity Power Banks",
    subtitle:
      "Authorized Anker, Baseus, and Ugreen power solutions built for safe, ultra-fast charging.",
    ctaLabel: "Explore Fast Chargers",
    ctaHref: "/category/fast-chargers-cables",
    imageUrl: "/seed-images/banner-power-accessories.webp",
    mobileImageUrl: "/seed-images/category-chargers-cables.webp",
    sortOrder: 2,
    isActive: true,
  },
  {
    title: "Karachi Flat Rs. 500 Delivery or Rs. 0 Store Pickup",
    subtitle:
      "Visit Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi or pay via COD, Raast, Easypaisa & JazzCash.",
    ctaLabel: "Browse Flash Deals",
    ctaHref: "/products?flashDeal=true",
    imageUrl: "/seed-images/banner-korangi-pickup.webp",
    mobileImageUrl: "/seed-images/product-karachi-dispatch.webp",
    sortOrder: 3,
    isActive: true,
  },
];
