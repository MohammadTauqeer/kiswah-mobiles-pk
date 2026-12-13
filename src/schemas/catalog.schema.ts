import { z } from "zod";

export const productStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
export type ProductStatusInput = z.infer<typeof productStatusSchema>;

export const authenticityTagSchema = z.enum([
  "ORIGINAL_SEALED",
  "OFFICIAL_WARRANTY",
  "PTA_APPROVED",
  "ORIGINAL_ACCESSORY",
]);
export type AuthenticityTagInput = z.infer<typeof authenticityTagSchema>;

export const productSortSchema = z.enum([
  "newest",
  "price_asc",
  "price_desc",
  "best_selling",
]);
export type ProductSortInput = z.infer<typeof productSortSchema>;

export const productSpecSchema = z.object({
  label: z.string().trim().min(1, "Spec label is required.").max(80),
  value: z.string().trim().min(1, "Spec value is required.").max(160),
});
export type ProductSpec = z.infer<typeof productSpecSchema>;

export const productVariantInputSchema = z
  .object({
    id: z.string().cuid().optional(),
    sku: z
      .string()
      .trim()
      .min(2, "SKU is required.")
      .max(64)
      .transform((val) => val.toUpperCase()),
    name: z.string().trim().min(1, "Variant name is required.").max(120),
    attributes: z.record(z.string(), z.string()).default({}),
    pricePkr: z.number().int().min(1, "Price must be at least Rs. 1."),
    compareAtPricePkr: z.number().int().min(1).nullable().optional(),
    stock: z.number().int().min(0, "Stock cannot be negative."),
    lowStockThreshold: z.number().int().min(0).default(5),
    isActive: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    if (
      data.compareAtPricePkr !== null &&
      data.compareAtPricePkr !== undefined &&
      data.compareAtPricePkr <= data.pricePkr
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["compareAtPricePkr"],
        message: "Compare-at price must be greater than selling price in PKR.",
      });
    }
  });
export type ProductVariantInput = z.infer<typeof productVariantInputSchema>;

export const productImageInputSchema = z.object({
  id: z.string().cuid().optional(),
  url: z.string().trim().min(1, "Image URL is required."),
  alt: z.string().trim().min(1, "Alt text is required.").max(160),
  sortOrder: z.number().int().min(0).default(0),
  isPrimary: z.boolean().default(false),
});
export type ProductImageInput = z.infer<typeof productImageInputSchema>;

export const createProductSchema = z.object({
  title: z.string().trim().min(3, "Product title must be at least 3 characters.").max(180),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case."),
  shortDescription: z.string().trim().min(10).max(320),
  description: z.string().trim().min(20).max(5000),
  categoryId: z.string().cuid("Valid category is required."),
  brandId: z.string().cuid("Valid brand is required."),
  specs: z.array(productSpecSchema).default([]),
  authenticityTags: z.array(authenticityTagSchema).min(1, "Select at least one authenticity tag."),
  warrantyInfo: z.string().trim().min(3).max(160),
  isPtaApproved: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isFlashDeal: z.boolean().default(false),
  status: productStatusSchema.default("DRAFT"),
  variants: z
    .array(productVariantInputSchema)
    .min(1, "At least one product variant is required."),
  images: z
    .array(productImageInputSchema)
    .min(1, "At least one product image is required."),
});
export type CreateProductInput = z.infer<typeof createProductSchema>;

export const updateProductSchema = createProductSchema.partial();
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export const reorderImagesSchema = z.object({
  images: z
    .array(
      z.object({
        id: z.string().cuid(),
        sortOrder: z.number().int().min(0),
        isPrimary: z.boolean(),
      }),
    )
    .min(1),
});
export type ReorderImagesInput = z.infer<typeof reorderImagesSchema>;

export const productSearchQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(100).optional(),
  brand: z.string().trim().max(100).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(1).optional(),
  badge: authenticityTagSchema.optional(),
  inStock: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((v) => v === true || v === "true")
    .optional(),
  featured: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((v) => v === true || v === "true")
    .optional(),
  flashDeal: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((v) => v === true || v === "true")
    .optional(),
  sort: productSortSchema.default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(24),
});
export type ProductSearchQuery = z.infer<typeof productSearchQuerySchema>;

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case."),
  description: z.string().trim().max(400).nullable().optional(),
  imageUrl: z.string().trim().max(400).nullable().optional(),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});
export type CategoryInput = z.infer<typeof categoryInputSchema>;

export const brandInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case."),
  logoUrl: z.string().trim().max(400).nullable().optional(),
  authenticityNote: z.string().trim().max(240).nullable().optional(),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});
export type BrandInput = z.infer<typeof brandInputSchema>;

export const bannerInputSchema = z.object({
  title: z.string().trim().min(3).max(140),
  subtitle: z.string().trim().max(260).nullable().optional(),
  ctaLabel: z.string().trim().min(2).max(50),
  ctaHref: z.string().trim().min(1).max(200),
  imageUrl: z.string().trim().min(1).max(400),
  mobileImageUrl: z.string().trim().max(400).nullable().optional(),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});
export type BannerInput = z.infer<typeof bannerInputSchema>;

export const createReviewSchema = z.object({
  productId: z.string().cuid("Valid product ID is required."),
  authorName: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5, "Review must be at least 5 characters.").max(1000),
});
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
