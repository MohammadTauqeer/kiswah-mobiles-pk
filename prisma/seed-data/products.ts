import { AuthenticityTag, ProductStatus } from "@prisma/client";

export interface SeedVariant {
  sku: string;
  name: string;
  attributes: Record<string, string>;
  pricePkr: number;
  compareAtPricePkr: number | null;
  stock: number;
  lowStockThreshold: number;
  isActive: boolean;
}

export interface SeedImage {
  url: string;
  alt: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface SeedProduct {
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  categorySlug: string;
  brandSlug: string;
  specs: Array<{ label: string; value: string }>;
  authenticityTags: AuthenticityTag[];
  warrantyInfo: string;
  isPtaApproved: boolean;
  isFeatured: boolean;
  isFlashDeal: boolean;
  salesCount: number;
  status: ProductStatus;
  variants: SeedVariant[];
  images: SeedImage[];
}

interface ProductTemplateSpec {
  categorySlug: string;
  brandSlug: string;
  models: readonly string[];
  editions: readonly string[];
  basePricePkr: number;
  priceStepPkr: number;
  warrantyInfo: string;
  isPtaApproved: boolean;
  tags: AuthenticityTag[];
  primaryImage: string;
  resolvePrimaryImage?: (model: string) => string;
  buildVariants: (
    skuPrefix: string,
    pricePkr: number,
    compareAtPricePkr: number | null,
    index: number,
  ) => SeedVariant[];
  buildSpecs: (model: string, edition: string) => Array<{ label: string; value: string }>;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const TEMPLATE_GROUPS: readonly ProductTemplateSpec[] = [
  // 1. Smartphones — 36 products (12 Apple, 12 Samsung, 12 Xiaomi)
  {
    categorySlug: "smartphones",
    brandSlug: "apple",
    models: ["iPhone 16 Pro Max", "iPhone 16 Pro", "iPhone 16", "iPhone 15 Pro", "iPhone 15", "iPhone 14"],
    editions: ["Official PTA Box Pack", "Factory Sealed Edition"],
    basePricePkr: 245000,
    priceStepPkr: 38000,
    warrantyInfo: "1 Year Apple Official & Mercantile Warranty",
    isPtaApproved: true,
    tags: ["ORIGINAL_SEALED", "OFFICIAL_WARRANTY", "PTA_APPROVED"],
    primaryImage: "/seed-images/product-smartphone-apple.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-256-BLK`,
        name: "256GB / Space Black",
        attributes: { storage: "256GB", color: "Space Black" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: idx % 11 === 0 ? 3 : 12 + (idx % 9),
        lowStockThreshold: 4,
        isActive: true,
      },
      {
        sku: `${skuPrefix}-512-TIT`,
        name: "512GB / Natural Titanium",
        attributes: { storage: "512GB", color: "Natural Titanium" },
        pricePkr: pricePkr + 55000,
        compareAtPricePkr: compareAt ? compareAt + 55000 : null,
        stock: 6 + (idx % 5),
        lowStockThreshold: 3,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Status", value: "Official PTA Approved" },
      { label: "Package", value: edition },
      { label: "Display", value: "Super Retina XDR OLED" },
      { label: "Connectivity", value: "5G / Wi-Fi 6E / MagSafe" },
      { label: "Model", value: model },
    ],
  },
  {
    categorySlug: "smartphones",
    brandSlug: "samsung",
    models: ["Galaxy S24 Ultra", "Galaxy S24 Plus", "Galaxy S24", "Galaxy A55 5G", "Galaxy A35 5G", "Galaxy Z Flip6"],
    editions: ["Pakistan Official PTA", "Dual-SIM Box Pack"],
    basePricePkr: 108000,
    priceStepPkr: 44000,
    warrantyInfo: "1 Year Samsung Pakistan Official Warranty",
    isPtaApproved: true,
    tags: ["ORIGINAL_SEALED", "OFFICIAL_WARRANTY", "PTA_APPROVED"],
    primaryImage: "/seed-images/product-smartphone-samsung.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-256-GRY`,
        name: "256GB / Titanium Gray",
        attributes: { storage: "256GB", color: "Titanium Gray" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: idx % 9 === 0 ? 2 : 14 + (idx % 7),
        lowStockThreshold: 4,
        isActive: true,
      },
      {
        sku: `${skuPrefix}-256-VIO`,
        name: "256GB / Cobalt Violet",
        attributes: { storage: "256GB", color: "Cobalt Violet" },
        pricePkr: pricePkr + 4000,
        compareAtPricePkr: compareAt ? compareAt + 4000 : null,
        stock: 9 + (idx % 6),
        lowStockThreshold: 4,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "PTA Status", value: "PTA Approved Dual SIM" },
      { label: "Edition", value: edition },
      { label: "Display", value: "Dynamic AMOLED 2X 120Hz" },
      { label: "Charging", value: "45W Super Fast Charging" },
      { label: "Model", value: model },
    ],
  },
  {
    categorySlug: "smartphones",
    brandSlug: "xiaomi",
    models: ["Xiaomi 14T Pro", "Redmi Note 13 Pro Plus", "Redmi Note 13 Pro", "Redmi Note 13", "Poco X6 Pro 5G", "Poco F6"],
    editions: ["Global PTA Official", "12GB RAM Edition"],
    basePricePkr: 56000,
    priceStepPkr: 24000,
    warrantyInfo: "1 Year Xiaomi Official Airlink Warranty",
    isPtaApproved: true,
    tags: ["ORIGINAL_SEALED", "OFFICIAL_WARRANTY", "PTA_APPROVED"],
    primaryImage: "/seed-images/product-smartphone-xiaomi.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-256-OBD`,
        name: "256GB / Obsidian Black",
        attributes: { storage: "256GB", color: "Obsidian Black" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: idx % 10 === 0 ? 0 : 18 + (idx % 12),
        lowStockThreshold: 5,
        isActive: true,
      },
      {
        sku: `${skuPrefix}-512-BLU`,
        name: "512GB / Midnight Blue",
        attributes: { storage: "512GB", color: "Midnight Blue" },
        pricePkr: pricePkr + 18000,
        compareAtPricePkr: compareAt ? compareAt + 18000 : null,
        stock: 11 + (idx % 5),
        lowStockThreshold: 5,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "PTA Compliance", value: "Official PTA Registered" },
      { label: "Variant", value: edition },
      { label: "Display", value: "120Hz AMOLED CrystalRes" },
      { label: "Fast Charge", value: "67W / 120W TurboCharge" },
      { label: "Series", value: model },
    ],
  },

  // 2. Earbuds & Audio — 36 products (Anker, Audionic, Baseus, Joyroom, Samsung, Apple)
  {
    categorySlug: "earbuds-audio",
    brandSlug: "anker",
    models: ["Soundcore Liberty 4 NC", "Soundcore Space A40", "Soundcore R50i", "Soundcore Life P3", "Soundcore A20i", "Soundcore Motion 300"],
    editions: ["Hi-Res ANC", "2026 Sealed Batch"],
    basePricePkr: 7800,
    priceStepPkr: 4500,
    warrantyInfo: "18 Months Official Anker Warranty",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "OFFICIAL_WARRANTY", "ORIGINAL_ACCESSORY"],
    primaryImage: "/seed-images/category-earbuds-audio.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-BLK`,
        name: "Velvet Black",
        attributes: { color: "Velvet Black" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 22 + (idx % 15),
        lowStockThreshold: 5,
        isActive: true,
      },
      {
        sku: `${skuPrefix}-WHT`,
        name: "Cloud White",
        attributes: { color: "Cloud White" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 14 + (idx % 8),
        lowStockThreshold: 5,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Bluetooth", value: "Bluetooth 5.3 Multipoint" },
      { label: "Edition", value: edition },
      { label: "Battery", value: "Up to 50 Hours with Case" },
      { label: "Water Resistance", value: "IPX4 / IPX5" },
      { label: "Model", value: model },
    ],
  },
  {
    categorySlug: "earbuds-audio",
    brandSlug: "audionic",
    models: ["Airbud 595 Flip", "Airbud 550", "Airbud 425", "Signature S-90 Neckband", "Rhythm R-70 TWS", "Max Pro Gaming Pods"],
    editions: ["ENC Quad Mic", "Pakistan Official Pack"],
    basePricePkr: 3600,
    priceStepPkr: 1100,
    warrantyInfo: "1 Year Official Audionic Brand Warranty",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "OFFICIAL_WARRANTY", "ORIGINAL_ACCESSORY"],
    primaryImage: "/seed-images/product-earbuds-audionic.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-BLK`,
        name: "Stealth Black",
        attributes: { color: "Stealth Black" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: idx % 7 === 0 ? 4 : 30 + (idx % 20),
        lowStockThreshold: 6,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Noise Reduction", value: "Quad-Mic ENC" },
      { label: "Edition", value: edition },
      { label: "Charging Port", value: "USB Type-C Fast Charge" },
      { label: "Low Latency", value: "45ms Gaming Mode" },
      { label: "Model", value: model },
    ],
  },
  {
    categorySlug: "earbuds-audio",
    brandSlug: "baseus",
    models: ["Bowie M2s Pro ANC", "Bowie E16 TWS", "Bowie WM02", "Bowie H1i Headphones", "Bowie MA10", "Eli Sport 1 Open-Ear"],
    editions: ["48dB ANC", "Global Retail Box"],
    basePricePkr: 4900,
    priceStepPkr: 2800,
    warrantyInfo: "1 Year Official Kiswah Replacement Warranty",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "ORIGINAL_ACCESSORY"],
    primaryImage: "/seed-images/product-earbuds-baseus.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-BLK`,
        name: "Cosmic Black",
        attributes: { color: "Cosmic Black" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 20 + (idx % 12),
        lowStockThreshold: 5,
        isActive: true,
      },
      {
        sku: `${skuPrefix}-PRP`,
        name: "Iris Purple",
        attributes: { color: "Iris Purple" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 10 + (idx % 7),
        lowStockThreshold: 5,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Acoustic Driver", value: "10mm Titanium Diaphragm" },
      { label: "Version", value: edition },
      { label: "App Support", value: "Baseus Smart EQ App" },
      { label: "Playtime", value: "30–35 Hours Total" },
      { label: "Model", value: model },
    ],
  },

  // 3. Fast Chargers & Cables — 38 products (Anker, Baseus, Ugreen, Samsung, Apple, Xiaomi)
  {
    categorySlug: "fast-chargers-cables",
    brandSlug: "anker",
    models: ["Nano II 65W GaN", "Prime 100W 3-Port GaN", "Nano 30W USB-C", "PowerLine III Flow USB-C Cable", "737 GaNPrime 120W", "313 45W Samsung PPS Charger"],
    editions: ["UK 3-Pin / PD 3.0", "Braided 100W Edition"],
    basePricePkr: 3400,
    priceStepPkr: 3200,
    warrantyInfo: "18 Months Official Anker Warranty",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "OFFICIAL_WARRANTY", "ORIGINAL_ACCESSORY"],
    primaryImage: "/seed-images/category-chargers-cables.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-BLK-15M`,
        name: "Black / Standard Pack",
        attributes: { color: "Black", length: "1.5m" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 28 + (idx % 15),
        lowStockThreshold: 6,
        isActive: true,
      },
      {
        sku: `${skuPrefix}-WHT-2M`,
        name: "White / Extended 2m",
        attributes: { color: "White", length: "2m" },
        pricePkr: pricePkr + 800,
        compareAtPricePkr: compareAt ? compareAt + 800 : null,
        stock: 16 + (idx % 8),
        lowStockThreshold: 5,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Technology", value: "GaN II ActiveShield 2.0" },
      { label: "Variant", value: edition },
      { label: "Safety", value: "Over-Voltage & Thermal Guard" },
      { label: "Compatibility", value: "iPhone, Samsung PPS, MacBook" },
      { label: "Model", value: model },
    ],
  },
  {
    categorySlug: "fast-chargers-cables",
    brandSlug: "baseus",
    models: ["GaN5 Pro 65W Charger", "GaN3 Pro 100W Desktop", "Crystal Shine 100W Type-C", "Tundra 240W Braided Cable", "SuperSi 20W PD Adapter", "MagPro 15W Wireless Pad"],
    editions: ["100W / 240W PD", "Compact UK Plug"],
    basePricePkr: 1950,
    priceStepPkr: 2100,
    warrantyInfo: "1 Year Official Kiswah Replacement Warranty",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "ORIGINAL_ACCESSORY"],
    primaryImage: "/seed-images/category-chargers-cables.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-1M`,
        name: "Cosmic Black / 1m",
        attributes: { color: "Black", length: "1m" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: idx % 8 === 0 ? 3 : 35 + (idx % 18),
        lowStockThreshold: 6,
        isActive: true,
      },
      {
        sku: `${skuPrefix}-2M`,
        name: "Cosmic Black / 2m",
        attributes: { color: "Black", length: "2m" },
        pricePkr: pricePkr + 550,
        compareAtPricePkr: compareAt ? compareAt + 550 : null,
        stock: 20 + (idx % 10),
        lowStockThreshold: 6,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Protocol", value: "PD 3.1 / QC 4.0+ / PPS" },
      { label: "Specification", value: edition },
      { label: "Build", value: "Flame-Retardant PC + Nylon" },
      { label: "Model", value: model },
    ],
  },
  {
    categorySlug: "fast-chargers-cables",
    brandSlug: "ugreen",
    models: ["Nexode 65W 3-Port GaN", "Nexode 140W PD 3.1", "Nexode Mini 30W", "Uno 65W Robot GaN", "100W USB-C to USB-C Braided", "MagFlow 2-in-1 Charger", "6-in-1 USB-C PD Hub"],
    editions: ["EU/UK Adapter", "100W E-Marker Chip"],
    basePricePkr: 2600,
    priceStepPkr: 2900,
    warrantyInfo: "1 Year Official Ugreen Brand Warranty",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "OFFICIAL_WARRANTY", "ORIGINAL_ACCESSORY"],
    primaryImage: "/seed-images/product-charger-ugreen.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-GRY`,
        name: "Space Gray",
        attributes: { color: "Space Gray" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 24 + (idx % 14),
        lowStockThreshold: 5,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Chipset", value: "GaNInfinity Smart Power" },
      { label: "Edition", value: edition },
      { label: "Certification", value: "CE / FCC / RoHS" },
      { label: "Model", value: model },
    ],
  },

  // 4. Power Banks — 34 products (Anker, Baseus, Xiaomi, Joyroom, Ugreen)
  {
    categorySlug: "power-banks",
    brandSlug: "anker",
    models: ["PowerCore 10000 Redux", "MagGo 10000mAh Qi2", "325 PowerCore 20000mAh", "737 PowerCore 24K 140W", "Prime 20000mAh 200W", "Zolo 10000mAh Built-in Cable"],
    editions: ["20W–140W PD", "Flight-Safe Certified"],
    basePricePkr: 7900,
    priceStepPkr: 5400,
    warrantyInfo: "18 Months Official Anker Warranty",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "OFFICIAL_WARRANTY", "ORIGINAL_ACCESSORY"],
    primaryImage: "/seed-images/category-power-banks.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-BLK`,
        name: "Matte Black",
        attributes: { color: "Matte Black" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 15 + (idx % 10),
        lowStockThreshold: 5,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Output", value: edition },
      { label: "Battery Cells", value: "High-Density Li-Polymer" },
      { label: "Protection", value: "MultiProtect Surge & Temp Control" },
      { label: "Model", value: model },
    ],
  },
  {
    categorySlug: "power-banks",
    brandSlug: "baseus",
    models: ["Bipow Digital 10000mAh 20W", "Bipow Digital 20000mAh 20W", "Adaman Metal 20000mAh 65W", "Blade Laptop Power Bank 100W", "Magnetic Mini 10000mAh 20W", "Star-Lord 30000mAh 22.5W"],
    editions: ["LED Display", "Digital Quick Charge"],
    basePricePkr: 5200,
    priceStepPkr: 2900,
    warrantyInfo: "1 Year Official Kiswah Replacement Warranty",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "ORIGINAL_ACCESSORY"],
    primaryImage: "/seed-images/category-power-banks.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-BLK`,
        name: "Obsidian Black",
        attributes: { color: "Obsidian Black" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 20 + (idx % 11),
        lowStockThreshold: 5,
        isActive: true,
      },
      {
        sku: `${skuPrefix}-WHT`,
        name: "Frost White",
        attributes: { color: "Frost White" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: idx % 10 === 0 ? 0 : 12 + (idx % 6),
        lowStockThreshold: 4,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Display", value: edition },
      { label: "Ports", value: "USB-C PD + Dual USB-A" },
      { label: "Airline Safe", value: "Yes (Under 100Wh)" },
      { label: "Model", value: model },
    ],
  },
  {
    categorySlug: "power-banks",
    brandSlug: "joyroom",
    models: ["Dazzling 10000mAh 22.5W", "JR-PBF01 20000mAh", "Magnetic MagSafe 10000mAh", "Cutie 10000mAh Built-in Cable", "30000mAh Outdoor Flashlight"],
    editions: ["22.5W Super Charge", "Slim Pocket Series"],
    basePricePkr: 4100,
    priceStepPkr: 1400,
    warrantyInfo: "1 Year Official Joyroom Warranty",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "ORIGINAL_ACCESSORY"],
    primaryImage: "/seed-images/product-powerbank-joyroom.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-BLK`,
        name: "Carbon Black",
        attributes: { color: "Carbon Black" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 25 + (idx % 12),
        lowStockThreshold: 5,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Charging Speed", value: edition },
      { label: "Cables", value: "USB-C & Lightning Support" },
      { label: "Model", value: model },
    ],
  },

  // 5. Smartwatches — 32 products (Apple, Samsung, Xiaomi, Joyroom)
  {
    categorySlug: "smartwatches",
    brandSlug: "apple",
    models: ["Apple Watch Series 10", "Apple Watch Ultra 2", "Apple Watch SE 2nd Gen", "Apple Watch Series 9"],
    editions: ["GPS Aluminum", "Titanium / Sport Loop"],
    basePricePkr: 84000,
    priceStepPkr: 42000,
    warrantyInfo: "1 Year Apple Official Warranty",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "OFFICIAL_WARRANTY"],
    primaryImage: "/seed-images/category-smartwatches.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-42-BLK`,
        name: "42mm / Jet Black",
        attributes: { size: "42mm", color: "Jet Black" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 7 + (idx % 6),
        lowStockThreshold: 3,
        isActive: true,
      },
      {
        sku: `${skuPrefix}-46-SLV`,
        name: "46mm / Silver Aluminum",
        attributes: { size: "46mm", color: "Silver" },
        pricePkr: pricePkr + 12000,
        compareAtPricePkr: compareAt ? compareAt + 12000 : null,
        stock: 5 + (idx % 4),
        lowStockThreshold: 3,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Display", value: "Always-On Retina LTPO OLED" },
      { label: "Edition", value: edition },
      { label: "Water Resistance", value: "50m / WR100 Swimproof" },
      { label: "Model", value: model },
    ],
  },
  {
    categorySlug: "smartwatches",
    brandSlug: "samsung",
    models: ["Galaxy Watch 7", "Galaxy Watch Ultra", "Galaxy Watch 6 Classic", "Galaxy Fit3"],
    editions: ["Bluetooth Official", "Rotating Bezel / Sport"],
    basePricePkr: 18500,
    priceStepPkr: 28000,
    warrantyInfo: "1 Year Samsung Pakistan Official Warranty",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "OFFICIAL_WARRANTY"],
    primaryImage: "/seed-images/product-smartwatch-samsung.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-44-GRY`,
        name: "Graphite / Sport Band",
        attributes: { color: "Graphite" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 11 + (idx % 7),
        lowStockThreshold: 4,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Sensors", value: "BioActive Heart Rate, SpO2 & Sleep" },
      { label: "Edition", value: edition },
      { label: "Durability", value: "IP68 + 5ATM Sapphire Glass" },
      { label: "Model", value: model },
    ],
  },
  {
    categorySlug: "smartwatches",
    brandSlug: "xiaomi",
    models: ["Xiaomi Watch S3", "Xiaomi Watch 2", "Redmi Watch 4", "Redmi Watch 5 Lite", "Smart Band 9", "Smart Band 8 Pro"],
    editions: ["AMOLED 60Hz", "Bluetooth Calling"],
    basePricePkr: 11500,
    priceStepPkr: 6200,
    warrantyInfo: "1 Year Official Xiaomi Warranty",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "OFFICIAL_WARRANTY"],
    primaryImage: "/seed-images/product-smartwatch-xiaomi.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-BLK`,
        name: "Obsidian Black",
        attributes: { color: "Obsidian Black" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 18 + (idx % 10),
        lowStockThreshold: 5,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Display", value: edition },
      { label: "Battery Life", value: "Up to 18 Days Typical Use" },
      { label: "Sports Modes", value: "150+ Workout Modes" },
      { label: "Model", value: model },
    ],
  },
  {
    categorySlug: "smartwatches",
    brandSlug: "joyroom",
    models: ["JR-FC2 Classic Calling Watch", "JR-FT5 Fit AMOLED", "JR-FV1 Rugged Sport", "JR-FT3 Pro"],
    editions: ["HD Display", "Dual Strap Combo"],
    basePricePkr: 6800,
    priceStepPkr: 1700,
    warrantyInfo: "1 Year Official Joyroom Warranty",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "ORIGINAL_ACCESSORY"],
    primaryImage: "/seed-images/category-smartwatches.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-BLK`,
        name: "Midnight Black",
        attributes: { color: "Midnight Black" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 20 + (idx % 9),
        lowStockThreshold: 5,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Calling", value: "One-Tap Bluetooth Calling" },
      { label: "Bundle", value: edition },
      { label: "Waterproof", value: "IP68 Splash & Rain Resistant" },
      { label: "Model", value: model },
    ],
  },

  // 6. Cases & Protectors — 36 products (Apple, Samsung, Baseus, Joyroom, Ugreen, Xiaomi)
  {
    categorySlug: "cases-protectors",
    brandSlug: "apple",
    models: ["iPhone 16 Pro Max MagSafe Silicone", "iPhone 16 Pro Clear MagSafe", "iPhone 15 Pro FineWoven MagSafe", "iPhone 15 MagSafe Silicone", "iPhone 14 Pro Max Leather MagSafe", "iPhone 16 Camera Ring Glass"],
    editions: ["Original MagSafe", "9H Sapphire Film"],
    basePricePkr: 3200,
    priceStepPkr: 2400,
    warrantyInfo: "7-Day Replacement Guarantee",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "ORIGINAL_ACCESSORY"],
    primaryImage: "/seed-images/product-case-magsafe.webp",
    resolvePrimaryImage: (model) =>
      /glass/i.test(model)
        ? "/seed-images/product-tempered-glass.webp"
        : "/seed-images/product-case-magsafe.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-BLK`,
        name: "Midnight Black",
        attributes: { color: "Midnight Black" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 30 + (idx % 16),
        lowStockThreshold: 6,
        isActive: true,
      },
      {
        sku: `${skuPrefix}-CLR`,
        name: "Crystal Clear",
        attributes: { color: "Crystal Clear" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 22 + (idx % 12),
        lowStockThreshold: 6,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Alignment", value: "Built-in N52 MagSafe Ring" },
      { label: "Type", value: edition },
      { label: "Protection", value: "Raised Bezel & Microfiber Lining" },
      { label: "Model", value: model },
    ],
  },
  {
    categorySlug: "cases-protectors",
    brandSlug: "samsung",
    models: ["Galaxy S24 Ultra Standing Grip Case", "Galaxy S24 Ultra Anti-Reflecting Film", "Galaxy S24 Silicone Cover", "Galaxy A55 Smart View Wallet", "Galaxy S24 Clear Gadget Case", "Galaxy Z Flip6 Kindsuit Case"],
    editions: ["Official Samsung Box", "Anti-Glare Pack"],
    basePricePkr: 2900,
    priceStepPkr: 1900,
    warrantyInfo: "7-Day Replacement Guarantee",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "ORIGINAL_ACCESSORY"],
    primaryImage: "/seed-images/category-cases-protectors.webp",
    resolvePrimaryImage: (model) =>
      /film/i.test(model)
        ? "/seed-images/product-tempered-glass.webp"
        : /clear/i.test(model)
          ? "/seed-images/product-case-magsafe.webp"
          : "/seed-images/category-cases-protectors.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-GRY`,
        name: "Dark Titanium",
        attributes: { color: "Dark Titanium" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 24 + (idx % 10),
        lowStockThreshold: 5,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Compatibility", value: "Official Galaxy Fit" },
      { label: "Edition", value: edition },
      { label: "Material", value: "Shock-Absorbing Polymer" },
      { label: "Model", value: model },
    ],
  },
  {
    categorySlug: "cases-protectors",
    brandSlug: "baseus",
    models: ["0.3mm 9H Tempered Glass 2-Pack", "Privacy Anti-Spy Glass", "Glitter MagSafe Armor Case", "Liquid Silica Gel Case", "Bionic Lens Protector Kit", "Ultra-Thin Matte Frosted Case"],
    editions: ["iPhone 16 / 15 Series", "Galaxy S24 Series"],
    basePricePkr: 1450,
    priceStepPkr: 550,
    warrantyInfo: "7-Day Replacement Guarantee",
    isPtaApproved: false,
    tags: ["ORIGINAL_SEALED", "ORIGINAL_ACCESSORY"],
    primaryImage: "/seed-images/product-case-baseus.webp",
    resolvePrimaryImage: (model) =>
      /(glass|protector)/i.test(model)
        ? "/seed-images/product-tempered-glass.webp"
        : "/seed-images/product-case-baseus.webp",
    buildVariants: (skuPrefix, pricePkr, compareAt, idx) => [
      {
        sku: `${skuPrefix}-STD`,
        name: "Dust-Free Applicator Kit",
        attributes: { finish: "9H Oleophobic" },
        pricePkr,
        compareAtPricePkr: compareAt,
        stock: 40 + (idx % 20),
        lowStockThreshold: 8,
        isActive: true,
      },
    ],
    buildSpecs: (model, edition) => [
      { label: "Hardness", value: "9H Diamond-Grade Glass / TPU" },
      { label: "Fitment", value: edition },
      { label: "Coating", value: "Anti-Fingerprint Oleophobic" },
      { label: "Model", value: model },
    ],
  },
];

export function buildSeedProducts(): SeedProduct[] {
  const products: SeedProduct[] = [];
  let counter = 1;

  for (const group of TEMPLATE_GROUPS) {
    for (let mIdx = 0; mIdx < group.models.length; mIdx += 1) {
      const model = group.models[mIdx] as string;
      for (let eIdx = 0; eIdx < group.editions.length; eIdx += 1) {
        const edition = group.editions[eIdx] as string;
        const seq = String(counter).padStart(3, "0");
        const title = `${group.brandSlug.charAt(0).toUpperCase() + group.brandSlug.slice(1)} ${model} — ${edition}`;
        const slug = slugify(`${group.brandSlug}-${model}-${edition}-${seq}`);
        const skuPrefix = `KSW-${seq}`;

        const rawPrice =
          group.basePricePkr + mIdx * group.priceStepPkr + eIdx * 1500;
        const isFlashDeal = counter % 15 === 0;
        const isFeatured = counter % 12 === 0 || isFlashDeal;
        const hasDiscount = isFlashDeal || counter % 3 === 0;
        const compareAt = hasDiscount
          ? Math.round((rawPrice * 1.16) / 100) * 100
          : null;

        products.push({
          title,
          slug,
          shortDescription: `100% original ${model} (${edition}) with ${group.warrantyInfo.toLowerCase()} and same-day Karachi dispatch.`,
          description: `Shop the genuine ${title} at Kiswah-Mobiles.PK. Every unit is sealed and verified for Pakistani buyers with ${group.warrantyInfo}. Available for flat Rs. 500 Karachi local delivery across Bhittai Colony, Korangi Crossing, DHA, Clifton, Gulshan, and supported zones, or Rs. 0 Store Pickup at Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi.`,
          categorySlug: group.categorySlug,
          brandSlug: group.brandSlug,
          specs: group.buildSpecs(model, edition),
          authenticityTags: group.tags,
          warrantyInfo: group.warrantyInfo,
          isPtaApproved: group.isPtaApproved,
          isFeatured,
          isFlashDeal,
          salesCount: (counter * 17) % 180,
          status: "PUBLISHED",
          variants: group.buildVariants(skuPrefix, rawPrice, compareAt, counter),
          images: [
            {
              url: group.resolvePrimaryImage
                ? group.resolvePrimaryImage(model)
                : group.primaryImage,
              alt: `${title} product view`,
              sortOrder: 0,
              isPrimary: true,
            },
            {
              url: "/seed-images/product-authenticity-seal.webp",
              alt: `${title} authenticity seal`,
              sortOrder: 1,
              isPrimary: false,
            },
            {
              url: "/seed-images/product-karachi-dispatch.webp",
              alt: `${title} Karachi dispatch and Korangi pickup`,
              sortOrder: 2,
              isPrimary: false,
            },
          ],
        });

        counter += 1;
      }
    }
  }

  return products;
}
