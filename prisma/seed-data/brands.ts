export interface SeedBrand {
  name: string;
  slug: string;
  logoUrl: string;
  authenticityNote: string;
  isFeatured: boolean;
  sortOrder: number;
  isActive: boolean;
}

export const SEED_BRANDS: readonly SeedBrand[] = [
  {
    name: "Apple",
    slug: "apple",
    logoUrl: "/seed-images/brand-apple.svg",
    authenticityNote: "100% Original Sealed & PTA-Approved Devices & MFi Gear",
    isFeatured: true,
    sortOrder: 1,
    isActive: true,
  },
  {
    name: "Samsung",
    slug: "samsung",
    logoUrl: "/seed-images/brand-samsung.svg",
    authenticityNote: "Official Samsung Pakistan Warranty & Genuine Accessories",
    isFeatured: true,
    sortOrder: 2,
    isActive: true,
  },
  {
    name: "Anker",
    slug: "anker",
    logoUrl: "/seed-images/brand-anker.svg",
    authenticityNote: "18-Month Authorized Anker Power & Soundcore Warranty",
    isFeatured: true,
    sortOrder: 3,
    isActive: true,
  },
  {
    name: "Baseus",
    slug: "baseus",
    logoUrl: "/seed-images/brand-baseus.svg",
    authenticityNote: "Genuine Baseus GaN Chargers, Cables & Audio with Scratch Code",
    isFeatured: true,
    sortOrder: 4,
    isActive: true,
  },
  {
    name: "Xiaomi",
    slug: "xiaomi",
    logoUrl: "/seed-images/brand-xiaomi.svg",
    authenticityNote: "Official PTA-Approved Xiaomi & Redmi Ecosystem Products",
    isFeatured: true,
    sortOrder: 5,
    isActive: true,
  },
  {
    name: "Joyroom",
    slug: "joyroom",
    logoUrl: "/seed-images/brand-joyroom.svg",
    authenticityNote: "Verified Original Joyroom Audio, Power & Car Accessories",
    isFeatured: true,
    sortOrder: 6,
    isActive: true,
  },
  {
    name: "Audionic",
    slug: "audionic",
    logoUrl: "/seed-images/brand-audionic.svg",
    authenticityNote: "Official Audionic Pakistan 1-Year Brand Warranty",
    isFeatured: true,
    sortOrder: 7,
    isActive: true,
  },
  {
    name: "Ugreen",
    slug: "ugreen",
    logoUrl: "/seed-images/brand-ugreen.svg",
    authenticityNote: "Genuine Ugreen Nexode GaN Chargers, Hubs & Braided Cables",
    isFeatured: true,
    sortOrder: 8,
    isActive: true,
  },
];
