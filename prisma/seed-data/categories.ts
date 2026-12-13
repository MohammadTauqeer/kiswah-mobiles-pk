export interface SeedCategory {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  isFeatured: boolean;
  sortOrder: number;
  isActive: boolean;
}

export const SEED_CATEGORIES: readonly SeedCategory[] = [
  {
    name: "Smartphones",
    slug: "smartphones",
    description:
      "100% original PTA-approved smartphones with sealed manufacturer packaging and official local warranty.",
    imageUrl: "/seed-images/category-smartphones.webp",
    isFeatured: true,
    sortOrder: 1,
    isActive: true,
  },
  {
    name: "Earbuds & Audio",
    slug: "earbuds-audio",
    description:
      "Active Noise Cancelling wireless earbuds, studio neckbands, and Bluetooth speakers from genuine brands.",
    imageUrl: "/seed-images/category-earbuds-audio.webp",
    isFeatured: true,
    sortOrder: 2,
    isActive: true,
  },
  {
    name: "Fast Chargers & Cables",
    slug: "fast-chargers-cables",
    description:
      "GaN wall adapters, PD USB-C fast chargers, MagSafe pads, and braided high-wattage cables.",
    imageUrl: "/seed-images/category-chargers-cables.webp",
    isFeatured: true,
    sortOrder: 3,
    isActive: true,
  },
  {
    name: "Power Banks",
    slug: "power-banks",
    description:
      "Reliable 10,000mAh to 30,000mAh fast-charging and magnetic wireless power banks for uninterrupted backup.",
    imageUrl: "/seed-images/category-power-banks.webp",
    isFeatured: true,
    sortOrder: 4,
    isActive: true,
  },
  {
    name: "Smartwatches",
    slug: "smartwatches",
    description:
      "AMOLED fitness trackers, Bluetooth calling smartwatches, and flagship wearables with official warranty.",
    imageUrl: "/seed-images/category-smartwatches.webp",
    isFeatured: true,
    sortOrder: 5,
    isActive: true,
  },
  {
    name: "Cases & Protectors",
    slug: "cases-protectors",
    description:
      "MagSafe armor cases, official silicone covers, camera lens rings, and 9H tempered glass protectors.",
    imageUrl: "/seed-images/category-cases-protectors.webp",
    isFeatured: true,
    sortOrder: 6,
    isActive: true,
  },
];
