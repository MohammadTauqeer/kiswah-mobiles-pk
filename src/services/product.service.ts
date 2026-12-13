import {
  AuthenticityTag,
  Prisma,
  ProductStatus,
} from "@prisma/client";
import { calculateDiscountPercent } from "@/lib/currency";
import { prisma } from "@/lib/prisma";
import {
  createProductSchema,
  productSearchQuerySchema,
  reorderImagesSchema,
  updateProductSchema,
  type CreateProductInput,
  type ProductSearchQuery,
  type ProductSpec,
  type ReorderImagesInput,
  type UpdateProductInput,
} from "@/schemas/catalog.schema";
import { AuditService } from "@/services/audit.service";
import type { ServiceActor } from "@/services/category.service";

export interface ProductVariantDTO {
  id: string;
  sku: string;
  name: string;
  attributes: Record<string, string>;
  pricePkr: number;
  compareAtPricePkr: number | null;
  discountPercent: number;
  stock: number;
  lowStockThreshold: number;
  isActive: boolean;
}

export interface ProductImageDTO {
  id: string;
  url: string;
  alt: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductReviewDTO {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface ProductSummaryDTO {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  category: { id: string; name: string; slug: string };
  brand: { id: string; name: string; slug: string };
  authenticityTags: AuthenticityTag[];
  warrantyInfo: string;
  isPtaApproved: boolean;
  isFeatured: boolean;
  isFlashDeal: boolean;
  salesCount: number;
  status: ProductStatus;
  pricePkr: number;
  compareAtPricePkr: number | null;
  discountPercent: number;
  totalStock: number;
  defaultVariantId: string | null;
  primaryImageUrl: string;
  primaryImageAlt: string;
  createdAt: string;
}

export interface ProductDetailDTO extends ProductSummaryDTO {
  description: string;
  specs: ProductSpec[];
  variants: ProductVariantDTO[];
  images: ProductImageDTO[];
  reviews: ProductReviewDTO[];
  averageRating: number;
  reviewCount: number;
}

export interface PaginatedProductsDTO {
  items: ProductSummaryDTO[];
  total: number;
  page: number;
  totalPages: number;
}

function parseSpecs(raw: Prisma.JsonValue): ProductSpec[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const specs: ProductSpec[] = [];
  for (const item of raw) {
    if (
      typeof item === "object" &&
      item !== null &&
      "label" in item &&
      "value" in item &&
      typeof item.label === "string" &&
      typeof item.value === "string"
    ) {
      specs.push({ label: item.label, value: item.value });
    }
  }
  return specs;
}

function parseAttributes(raw: Prisma.JsonValue): Record<string, string> {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return {};
  }
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string") {
      out[k] = v;
    }
  }
  return out;
}

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: {
    category: { select: { id: true; name: true; slug: true } };
    brand: { select: { id: true; name: true; slug: true } };
    variants: true;
    images: true;
  };
}>;

function mapSummary(product: ProductWithRelations): ProductSummaryDTO {
  const activeVariants = product.variants.filter((v) => v.isActive);
  const pool = activeVariants.length > 0 ? activeVariants : product.variants;
  const sortedByPrice = [...pool].sort((a, b) => a.pricePkr - b.pricePkr);
  const preferredVariant =
    sortedByPrice.find((v) => v.stock > 0) ?? sortedByPrice[0] ?? null;

  const pricePkr = preferredVariant?.pricePkr ?? 0;
  const compareAtPricePkr = preferredVariant?.compareAtPricePkr ?? null;
  const discountPercent =
    compareAtPricePkr !== null
      ? calculateDiscountPercent(compareAtPricePkr, pricePkr)
      : 0;
  const totalStock = pool.reduce((sum, v) => sum + Math.max(0, v.stock), 0);

  const sortedImages = [...product.images].sort((a, b) => {
    if (a.isPrimary !== b.isPrimary) {
      return a.isPrimary ? -1 : 1;
    }
    return a.sortOrder - b.sortOrder;
  });
  const primaryImage = sortedImages[0];

  return {
    id: product.id,
    title: product.title,
    slug: product.slug,
    shortDescription: product.shortDescription,
    category: product.category,
    brand: product.brand,
    authenticityTags: product.authenticityTags,
    warrantyInfo: product.warrantyInfo,
    isPtaApproved: product.isPtaApproved,
    isFeatured: product.isFeatured,
    isFlashDeal: product.isFlashDeal,
    salesCount: product.salesCount,
    status: product.status,
    pricePkr,
    compareAtPricePkr,
    discountPercent,
    totalStock,
    defaultVariantId: preferredVariant?.id ?? null,
    primaryImageUrl: primaryImage?.url ?? "/seed-images/category-smartphones.webp",
    primaryImageAlt: primaryImage?.alt ?? product.title,
    createdAt: product.createdAt.toISOString(),
  };
}

export class ProductService {
  public static async searchProducts(
    rawQuery: Partial<ProductSearchQuery> = {},
  ): Promise<PaginatedProductsDTO> {
    const query = productSearchQuerySchema.parse(rawQuery);

    const where: Prisma.ProductWhereInput = {
      status: "PUBLISHED",
      category: { isActive: true },
      brand: { isActive: true },
    };

    if (query.q && query.q.length > 0) {
      where.OR = [
        { title: { contains: query.q, mode: "insensitive" } },
        { shortDescription: { contains: query.q, mode: "insensitive" } },
        { brand: { name: { contains: query.q, mode: "insensitive" } } },
        { category: { name: { contains: query.q, mode: "insensitive" } } },
        {
          variants: {
            some: { sku: { contains: query.q, mode: "insensitive" } },
          },
        },
      ];
    }

    if (query.category) {
      where.category = { isActive: true, slug: query.category };
    }

    if (query.brand) {
      where.brand = { isActive: true, slug: query.brand };
    }

    if (query.badge) {
      where.authenticityTags = { has: query.badge };
    }

    if (query.featured) {
      where.isFeatured = true;
    }

    if (query.flashDeal) {
      where.isFlashDeal = true;
    }

    const variantFilter: Prisma.ProductVariantWhereInput = { isActive: true };
    if (query.minPrice !== undefined) {
      variantFilter.pricePkr = {
        ...(typeof variantFilter.pricePkr === "object"
          ? variantFilter.pricePkr
          : {}),
        gte: query.minPrice,
      };
    }
    if (query.maxPrice !== undefined) {
      variantFilter.pricePkr = {
        ...(typeof variantFilter.pricePkr === "object"
          ? variantFilter.pricePkr
          : {}),
        lte: query.maxPrice,
      };
    }
    if (query.inStock) {
      variantFilter.stock = { gt: 0 };
    }

    where.variants = { some: variantFilter };

    const include = {
      category: { select: { id: true, name: true, slug: true } },
      brand: { select: { id: true, name: true, slug: true } },
      variants: { where: { isActive: true }, orderBy: { pricePkr: "asc" as const } },
      images: { orderBy: { sortOrder: "asc" as const } },
    };

    if (query.sort === "price_asc" || query.sort === "price_desc") {
      const allMatching = await prisma.product.findMany({
        where,
        include,
      });

      const summaries = allMatching.map(mapSummary);
      summaries.sort((a, b) =>
        query.sort === "price_asc"
          ? a.pricePkr - b.pricePkr
          : b.pricePkr - a.pricePkr,
      );

      const total = summaries.length;
      const totalPages = Math.max(1, Math.ceil(total / query.limit));
      const start = (query.page - 1) * query.limit;
      const items = summaries.slice(start, start + query.limit);

      return { items, total, page: query.page, totalPages };
    }

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      query.sort === "best_selling"
        ? { salesCount: "desc" }
        : { createdAt: "desc" };

    const [total, rows] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include,
        orderBy,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / query.limit));

    return {
      items: rows.map(mapSummary),
      total,
      page: query.page,
      totalPages,
    };
  }

  public static async getProductBySlug(
    slug: string,
  ): Promise<ProductDetailDTO | null> {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        variants: {
          where: { isActive: true },
          orderBy: { pricePkr: "asc" },
        },
        images: { orderBy: { sortOrder: "asc" } },
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!product || product.status !== "PUBLISHED") {
      return null;
    }

    const summary = mapSummary(product);
    const reviewCount = product.reviews.length;
    const averageRating =
      reviewCount > 0
        ? Number(
            (
              product.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
            ).toFixed(1),
          )
        : 0;

    return {
      ...summary,
      description: product.description,
      specs: parseSpecs(product.specs),
      variants: product.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        name: v.name,
        attributes: parseAttributes(v.attributes),
        pricePkr: v.pricePkr,
        compareAtPricePkr: v.compareAtPricePkr,
        discountPercent:
          v.compareAtPricePkr !== null
            ? calculateDiscountPercent(v.compareAtPricePkr, v.pricePkr)
            : 0,
        stock: v.stock,
        lowStockThreshold: v.lowStockThreshold,
        isActive: v.isActive,
      })),
      images: product.images.map((img) => ({
        id: img.id,
        url: img.url,
        alt: img.alt,
        sortOrder: img.sortOrder,
        isPrimary: img.isPrimary,
      })),
      reviews: product.reviews.map((rev) => ({
        id: rev.id,
        authorName: rev.authorName,
        rating: rev.rating,
        comment: rev.comment,
        isVerifiedPurchase: rev.isVerifiedPurchase,
        createdAt: rev.createdAt.toISOString(),
      })),
      averageRating,
      reviewCount,
    };
  }

  public static async getProductById(
    id: string,
  ): Promise<ProductDetailDTO | null> {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        variants: { orderBy: { pricePkr: "asc" } },
        images: { orderBy: { sortOrder: "asc" } },
        reviews: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!product) {
      return null;
    }

    const summary = mapSummary(product);
    const reviewCount = product.reviews.length;
    const averageRating =
      reviewCount > 0
        ? Number(
            (
              product.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
            ).toFixed(1),
          )
        : 0;

    return {
      ...summary,
      description: product.description,
      specs: parseSpecs(product.specs),
      variants: product.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        name: v.name,
        attributes: parseAttributes(v.attributes),
        pricePkr: v.pricePkr,
        compareAtPricePkr: v.compareAtPricePkr,
        discountPercent:
          v.compareAtPricePkr !== null
            ? calculateDiscountPercent(v.compareAtPricePkr, v.pricePkr)
            : 0,
        stock: v.stock,
        lowStockThreshold: v.lowStockThreshold,
        isActive: v.isActive,
      })),
      images: product.images.map((img) => ({
        id: img.id,
        url: img.url,
        alt: img.alt,
        sortOrder: img.sortOrder,
        isPrimary: img.isPrimary,
      })),
      reviews: product.reviews.map((rev) => ({
        id: rev.id,
        authorName: rev.authorName,
        rating: rev.rating,
        comment: rev.comment,
        isVerifiedPurchase: rev.isVerifiedPurchase,
        createdAt: rev.createdAt.toISOString(),
      })),
      averageRating,
      reviewCount,
    };
  }

  public static async listAdminProducts(params: {
    q?: string;
    status?: ProductStatus;
    categoryId?: string;
    brandId?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedProductsDTO> {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(Math.max(1, params.limit ?? 25), 100);
    const where: Prisma.ProductWhereInput = {};

    if (params.status) {
      where.status = params.status;
    }
    if (params.categoryId) {
      where.categoryId = params.categoryId;
    }
    if (params.brandId) {
      where.brandId = params.brandId;
    }
    if (params.q && params.q.trim().length > 0) {
      const q = params.q.trim();
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { slug: { contains: q, mode: "insensitive" } },
        { variants: { some: { sku: { contains: q, mode: "insensitive" } } } },
      ];
    }

    const [total, rows] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } },
          variants: { orderBy: { pricePkr: "asc" } },
          images: { orderBy: { sortOrder: "asc" } },
        },
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      items: rows.map(mapSummary),
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  public static async createProduct(
    rawInput: CreateProductInput,
    actor: ServiceActor,
  ): Promise<ProductDetailDTO> {
    const data = createProductSchema.parse(rawInput);

    const createdId = await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          title: data.title,
          slug: data.slug,
          shortDescription: data.shortDescription,
          description: data.description,
          categoryId: data.categoryId,
          brandId: data.brandId,
          specs: data.specs as Prisma.InputJsonValue,
          authenticityTags: data.authenticityTags,
          warrantyInfo: data.warrantyInfo,
          isPtaApproved: data.isPtaApproved,
          isFeatured: data.isFeatured,
          isFlashDeal: data.isFlashDeal,
          status: data.status,
          variants: {
            create: data.variants.map((v) => ({
              sku: v.sku,
              name: v.name,
              attributes: v.attributes as Prisma.InputJsonValue,
              pricePkr: v.pricePkr,
              compareAtPricePkr: v.compareAtPricePkr ?? null,
              stock: v.stock,
              lowStockThreshold: v.lowStockThreshold,
              isActive: v.isActive,
            })),
          },
          images: {
            create: data.images.map((img, index) => ({
              url: img.url,
              alt: img.alt,
              sortOrder: img.sortOrder ?? index,
              isPrimary: index === 0 ? true : img.isPrimary,
            })),
          },
        },
      });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "PRODUCT_CREATED",
          entityType: "Product",
          entityId: product.id,
          summary: `Created product "${product.title}" with ${data.variants.length} variant(s)`,
        },
        tx,
      );

      return product.id;
    });

    const created = await ProductService.getProductById(createdId);
    if (!created) {
      throw new Error("Created product could not be reloaded.");
    }
    return created;
  }

  public static async updateProduct(
    id: string,
    rawInput: UpdateProductInput,
    actor: ServiceActor,
  ): Promise<ProductDetailDTO> {
    const data = updateProductSchema.parse(rawInput);

    await prisma.$transaction(async (tx) => {
      const existing = await tx.product.findUniqueOrThrow({ where: { id } });

      await tx.product.update({
        where: { id },
        data: {
          ...(data.title !== undefined ? { title: data.title } : {}),
          ...(data.slug !== undefined ? { slug: data.slug } : {}),
          ...(data.shortDescription !== undefined
            ? { shortDescription: data.shortDescription }
            : {}),
          ...(data.description !== undefined
            ? { description: data.description }
            : {}),
          ...(data.categoryId !== undefined
            ? { categoryId: data.categoryId }
            : {}),
          ...(data.brandId !== undefined ? { brandId: data.brandId } : {}),
          ...(data.specs !== undefined
            ? { specs: data.specs as Prisma.InputJsonValue }
            : {}),
          ...(data.authenticityTags !== undefined
            ? { authenticityTags: data.authenticityTags }
            : {}),
          ...(data.warrantyInfo !== undefined
            ? { warrantyInfo: data.warrantyInfo }
            : {}),
          ...(data.isPtaApproved !== undefined
            ? { isPtaApproved: data.isPtaApproved }
            : {}),
          ...(data.isFeatured !== undefined
            ? { isFeatured: data.isFeatured }
            : {}),
          ...(data.isFlashDeal !== undefined
            ? { isFlashDeal: data.isFlashDeal }
            : {}),
          ...(data.status !== undefined ? { status: data.status } : {}),
        },
      });

      if (data.variants) {
        const keepIds = data.variants
          .map((v) => v.id)
          .filter((vid): vid is string => typeof vid === "string");

        await tx.productVariant.updateMany({
          where: { productId: id, id: { notIn: keepIds } },
          data: { isActive: false },
        });

        for (const variant of data.variants) {
          if (variant.id) {
            await tx.productVariant.update({
              where: { id: variant.id },
              data: {
                sku: variant.sku,
                name: variant.name,
                attributes: variant.attributes as Prisma.InputJsonValue,
                pricePkr: variant.pricePkr,
                compareAtPricePkr: variant.compareAtPricePkr ?? null,
                stock: variant.stock,
                lowStockThreshold: variant.lowStockThreshold,
                isActive: variant.isActive,
              },
            });
          } else {
            await tx.productVariant.create({
              data: {
                productId: id,
                sku: variant.sku,
                name: variant.name,
                attributes: variant.attributes as Prisma.InputJsonValue,
                pricePkr: variant.pricePkr,
                compareAtPricePkr: variant.compareAtPricePkr ?? null,
                stock: variant.stock,
                lowStockThreshold: variant.lowStockThreshold,
                isActive: variant.isActive,
              },
            });
          }
        }
      }

      if (data.images) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: data.images.map((img, idx) => ({
            productId: id,
            url: img.url,
            alt: img.alt,
            sortOrder: img.sortOrder ?? idx,
            isPrimary: idx === 0 ? true : img.isPrimary,
          })),
        });
      }

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "PRODUCT_UPDATED",
          entityType: "Product",
          entityId: id,
          summary: `Updated product "${data.title ?? existing.title}"`,
        },
        tx,
      );
    });

    const updated = await ProductService.getProductById(id);
    if (!updated) {
      throw new Error("Updated product could not be reloaded.");
    }
    return updated;
  }

  public static async duplicateProduct(
    id: string,
    actor: ServiceActor,
  ): Promise<ProductDetailDTO> {
    const suffix = Math.random().toString(36).slice(2, 6);

    const newId = await prisma.$transaction(async (tx) => {
      const source = await tx.product.findUniqueOrThrow({
        where: { id },
        include: { variants: true, images: true },
      });

      const cloned = await tx.product.create({
        data: {
          title: `${source.title} (Copy)`,
          slug: `${source.slug}-copy-${suffix}`,
          shortDescription: source.shortDescription,
          description: source.description,
          categoryId: source.categoryId,
          brandId: source.brandId,
          specs: source.specs as Prisma.InputJsonValue,
          authenticityTags: source.authenticityTags,
          warrantyInfo: source.warrantyInfo,
          isPtaApproved: source.isPtaApproved,
          isFeatured: false,
          isFlashDeal: false,
          status: "DRAFT",
          variants: {
            create: source.variants.map((v, idx) => ({
              sku: `${v.sku}-COPY-${suffix.toUpperCase()}-${idx + 1}`,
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
            create: source.images.map((img) => ({
              url: img.url,
              alt: img.alt,
              sortOrder: img.sortOrder,
              isPrimary: img.isPrimary,
            })),
          },
        },
      });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "PRODUCT_DUPLICATED",
          entityType: "Product",
          entityId: cloned.id,
          summary: `Duplicated "${source.title}" into "${cloned.title}"`,
        },
        tx,
      );

      return cloned.id;
    });

    const duplicated = await ProductService.getProductById(newId);
    if (!duplicated) {
      throw new Error("Duplicated product could not be loaded.");
    }
    return duplicated;
  }

  public static async reorderImages(
    productId: string,
    rawInput: ReorderImagesInput,
    actor: ServiceActor,
  ): Promise<void> {
    const data = reorderImagesSchema.parse(rawInput);

    await prisma.$transaction(async (tx) => {
      for (const item of data.images) {
        await tx.productImage.update({
          where: { id: item.id, productId },
          data: { sortOrder: item.sortOrder, isPrimary: item.isPrimary },
        });
      }

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "PRODUCT_IMAGES_REORDERED",
          entityType: "Product",
          entityId: productId,
          summary: `Reordered ${data.images.length} product images`,
        },
        tx,
      );
    });
  }

  public static async deleteOrArchiveProduct(
    id: string,
    actor: ServiceActor,
  ): Promise<"DELETED" | "ARCHIVED"> {
    return prisma.$transaction(async (tx) => {
      const product = await tx.product.findUniqueOrThrow({
        where: { id },
        include: { _count: { select: { orderItems: true } } },
      });

      if (product._count.orderItems > 0) {
        await tx.product.update({
          where: { id },
          data: { status: "ARCHIVED" },
        });

        await AuditService.record(
          {
            actorId: actor.id,
            actorEmail: actor.email,
            action: "PRODUCT_ARCHIVED",
            entityType: "Product",
            entityId: id,
            summary: `Archived product "${product.title}" (referenced by historical orders)`,
          },
          tx,
        );
        return "ARCHIVED";
      }

      await tx.product.delete({ where: { id } });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "PRODUCT_DELETED",
          entityType: "Product",
          entityId: id,
          summary: `Deleted product "${product.title}"`,
        },
        tx,
      );
      return "DELETED";
    });
  }
}
