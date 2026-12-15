import { PrismaClient, UserRole, type Prisma } from "@prisma/client";
import { hashPassword } from "../src/lib/auth";
import {
  DEFAULT_KARACHI_DELIVERY_FEE_PKR,
  DEFAULT_KARACHI_ZONES,
  SHOP_ADDRESS,
  SHOP_NAME,
} from "../src/lib/karachi-zones";
import { SEED_BANNERS } from "./seed-data/banners";
import { SEED_BRANDS } from "./seed-data/brands";
import { SEED_CATEGORIES } from "./seed-data/categories";
import { SEED_FAQS } from "./seed-data/faqs";
import { buildSeedProducts } from "./seed-data/products";

const prisma = new PrismaClient();

async function seedStoreSettings(): Promise<void> {
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      storeName: SHOP_NAME,
      shopAddress: SHOP_ADDRESS,
      supportPhone: "+92-300-2450125",
      supportEmail: "support@kiswah-mobiles.pk",
      karachiDeliveryFeePkr: DEFAULT_KARACHI_DELIVERY_FEE_PKR,
      supportedKarachiZones: [...DEFAULT_KARACHI_ZONES],
      bankTransferDetails:
        "Meezan Bank | Account Title: Kiswah Mobiles PK | IBAN: PK42MEZN0001230104567890",
      raastDetails: "Raast ID: 03002450125 | Title: Kiswah Mobiles PK",
      easypaisaDetails: "Easypaisa Mobile Account: 03002450125 (Kiswah Mobiles PK)",
      jazzcashDetails: "JazzCash Mobile Account: 03002450125 (Kiswah Mobiles PK)",
    },
    update: {
      storeName: SHOP_NAME,
      shopAddress: SHOP_ADDRESS,
      karachiDeliveryFeePkr: DEFAULT_KARACHI_DELIVERY_FEE_PKR,
      supportedKarachiZones: [...DEFAULT_KARACHI_ZONES],
    },
  });
}

const LEGACY_ADMIN_EMAIL = "admin@kiswah-stores.pk";

async function seedAdminUser(): Promise<void> {
  const configuredEmail = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
  const email =
    configuredEmail && configuredEmail.length > 0
      ? configuredEmail
      : "admin@kiswah-mobiles.pk";
  const configuredPassword = process.env.ADMIN_SEED_PASSWORD;
  const password =
    configuredPassword && configuredPassword.length > 0
      ? configuredPassword
      : "ChangeMeStrongPass123!";
  const passwordHash = await hashPassword(password);

  const adminUser = await prisma.user.upsert({
    where: { email },
    create: {
      name: "Kiswah Super Admin",
      email,
      phone: "03002450125",
      passwordHash,
      role: UserRole.SUPER_ADMIN,
      isActive: true,
    },
    update: {
      passwordHash,
      role: UserRole.SUPER_ADMIN,
      isActive: true,
    },
  });

  if (email !== LEGACY_ADMIN_EMAIL) {
    const legacyAdmin = await prisma.user.findUnique({
      where: { email: LEGACY_ADMIN_EMAIL },
      select: { id: true },
    });

    if (legacyAdmin) {
      await prisma.$transaction([
        prisma.auditLog.updateMany({
          where: { actorId: legacyAdmin.id },
          data: { actorId: adminUser.id },
        }),
        prisma.user.delete({
          where: { id: legacyAdmin.id },
        }),
      ]);
    }
  }
}

async function seedCategoriesAndBrands(): Promise<{
  categoryMap: Map<string, string>;
  brandMap: Map<string, string>;
}> {
  const categoryMap = new Map<string, string>();
  for (const cat of SEED_CATEGORIES) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      create: cat,
      update: {
        name: cat.name,
        description: cat.description,
        imageUrl: cat.imageUrl,
        isFeatured: cat.isFeatured,
        sortOrder: cat.sortOrder,
        isActive: cat.isActive,
      },
    });
    categoryMap.set(saved.slug, saved.id);
  }

  const brandMap = new Map<string, string>();
  for (const brand of SEED_BRANDS) {
    const saved = await prisma.brand.upsert({
      where: { slug: brand.slug },
      create: brand,
      update: {
        name: brand.name,
        logoUrl: brand.logoUrl,
        authenticityNote: brand.authenticityNote,
        isFeatured: brand.isFeatured,
        sortOrder: brand.sortOrder,
        isActive: brand.isActive,
      },
    });
    brandMap.set(saved.slug, saved.id);
  }

  return { categoryMap, brandMap };
}

async function seedBannersAndFaqs(): Promise<void> {
  const existingBanners = await prisma.heroBanner.findMany({
    select: { id: true, sortOrder: true, imageUrl: true, mobileImageUrl: true },
  });
  if (existingBanners.length === 0) {
    await prisma.heroBanner.createMany({
      data: [...SEED_BANNERS],
    });
  } else {
    for (const seedBanner of SEED_BANNERS) {
      const existing = existingBanners.find(
        (b) => b.sortOrder === seedBanner.sortOrder,
      );
      if (
        existing &&
        existing.imageUrl.startsWith("/seed-images/") &&
        (existing.imageUrl !== seedBanner.imageUrl ||
          existing.mobileImageUrl !== seedBanner.mobileImageUrl)
      ) {
        await prisma.heroBanner.update({
          where: { id: existing.id },
          data: {
            imageUrl: seedBanner.imageUrl,
            mobileImageUrl: seedBanner.mobileImageUrl,
          },
        });
      }
    }
  }

  const faqCount = await prisma.fAQEntry.count();
  if (faqCount === 0) {
    await prisma.fAQEntry.createMany({
      data: [...SEED_FAQS],
    });
  }
}

async function seedCoupons(): Promise<void> {
  const coupons = [
    {
      code: "KISWAH500",
      discountType: "FIXED_PKR" as const,
      discountValue: 500,
      minOrderPkr: 5000,
      maxDiscountPkr: 500,
      isActive: true,
    },
    {
      code: "KARACHI10",
      discountType: "PERCENTAGE" as const,
      discountValue: 10,
      minOrderPkr: 10000,
      maxDiscountPkr: 3000,
      isActive: true,
    },
  ];

  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      create: c,
      update: {
        discountType: c.discountType,
        discountValue: c.discountValue,
        minOrderPkr: c.minOrderPkr,
        maxDiscountPkr: c.maxDiscountPkr,
        isActive: c.isActive,
      },
    });
  }
}

async function seedProducts(
  categoryMap: Map<string, string>,
  brandMap: Map<string, string>,
): Promise<number> {
  const seedProductsList = buildSeedProducts();
  const existingRows = await prisma.product.findMany({
    select: {
      id: true,
      slug: true,
      images: {
        select: { id: true, url: true, alt: true, sortOrder: true, isPrimary: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });
  const existingBySlug = new Map(existingRows.map((row) => [row.slug, row]));

  for (const item of seedProductsList) {
    const existing = existingBySlug.get(item.slug);
    if (existing) {
      for (const nextImg of item.images) {
        const existingImg =
          existing.images.find((img) => img.sortOrder === nextImg.sortOrder) ??
          (nextImg.isPrimary
            ? existing.images.find((img) => img.isPrimary)
            : undefined);
        if (
          existingImg &&
          existingImg.url.startsWith("/seed-images/") &&
          (existingImg.url !== nextImg.url || existingImg.alt !== nextImg.alt)
        ) {
          await prisma.productImage.update({
            where: { id: existingImg.id },
            data: { url: nextImg.url, alt: nextImg.alt },
          });
        }
      }
      continue;
    }

    const categoryId = categoryMap.get(item.categorySlug);
    const brandId = brandMap.get(item.brandSlug);
    if (!categoryId || !brandId) {
      throw new Error(
        `Missing category (${item.categorySlug}) or brand (${item.brandSlug}) for ${item.slug}`,
      );
    }

    await prisma.product.create({
      data: {
        title: item.title,
        slug: item.slug,
        shortDescription: item.shortDescription,
        description: item.description,
        categoryId,
        brandId,
        specs: item.specs as Prisma.InputJsonValue,
        authenticityTags: item.authenticityTags,
        warrantyInfo: item.warrantyInfo,
        isPtaApproved: item.isPtaApproved,
        isFeatured: item.isFeatured,
        isFlashDeal: item.isFlashDeal,
        salesCount: item.salesCount,
        status: item.status,
        variants: {
          create: item.variants.map((v) => ({
            sku: v.sku,
            name: v.name,
            attributes: v.attributes as Prisma.InputJsonValue,
            pricePkr: v.pricePkr,
            compareAtPricePkr: v.compareAtPricePkr,
            stock: v.stock,
            lowStockThreshold: v.lowStockThreshold,
            isActive: v.isActive,
          })),
        },
        images: {
          create: item.images.map((img) => ({
            url: img.url,
            alt: img.alt,
            sortOrder: img.sortOrder,
            isPrimary: img.isPrimary,
          })),
        },
      },
    });
  }

  return prisma.product.count();
}

async function main(): Promise<void> {
  await seedStoreSettings();
  await seedAdminUser();
  const { categoryMap, brandMap } = await seedCategoriesAndBrands();
  await seedBannersAndFaqs();
  await seedCoupons();
  const totalProducts = await seedProducts(categoryMap, brandMap);

  const [categoryCount, brandCount, faqCount, variantCount] = await Promise.all([
    prisma.category.count(),
    prisma.brand.count(),
    prisma.fAQEntry.count(),
    prisma.productVariant.count(),
  ]);

  console.log(
    JSON.stringify(
      {
        seeded: true,
        shopAddress: SHOP_ADDRESS,
        karachiDeliveryFeePkr: DEFAULT_KARACHI_DELIVERY_FEE_PKR,
        categories: categoryCount,
        brands: brandCount,
        faqs: faqCount,
        products: totalProducts,
        variants: variantCount,
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error: unknown) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
