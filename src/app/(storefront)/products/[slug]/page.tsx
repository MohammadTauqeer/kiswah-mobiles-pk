import { CheckCircle2, ChevronRight, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import * as React from "react";
import { PdpGallery } from "@/components/storefront/PdpGallery";
import { ProductPurchasePanel } from "@/components/storefront/ProductPurchasePanel";
import { ProductReviewsSection } from "@/components/storefront/ProductReviewsSection";
import { TechSpecsTable } from "@/components/storefront/TechSpecsTable";
import { Badge } from "@/components/ui/badge";
import { formatPkr } from "@/lib/currency";
import { SHOP_NAME } from "@/lib/karachi-zones";
import { ProductService } from "@/services/product.service";

export const dynamic = "force-dynamic";

type ParamsInput = Promise<{ slug: string }>;

const TAG_LABELS: Record<string, string> = {
  ORIGINAL_SEALED: "100% Original Sealed",
  OFFICIAL_WARRANTY: "Official Brand Warranty",
  PTA_APPROVED: "PTA Approved",
  ORIGINAL_ACCESSORY: "Original Accessory",
};

export async function generateMetadata({
  params,
}: {
  params: ParamsInput;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await ProductService.getProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: `${product.title} — ${formatPkr(product.pricePkr)}`,
    description: product.shortDescription,
    openGraph: {
      title: `${product.title} | ${SHOP_NAME}`,
      description: product.shortDescription,
      images: product.primaryImageUrl ? [product.primaryImageUrl] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: ParamsInput;
}): Promise<React.ReactElement> {
  const { slug } = await params;
  const product = await ProductService.getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.shortDescription,
    image: product.images.map((i) => `${siteUrl}${i.url}`),
    brand: { "@type": "Brand", name: product.brand.name },
    sku: product.variants[0]?.sku ?? product.slug,
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: product.pricePkr,
      availability:
        product.totalStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `${siteUrl}/products/${product.slug}`,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: product.category.name,
        item: `${siteUrl}/category/${product.category.slug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.title,
        item: `${siteUrl}/products/${product.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 pb-28 md:pb-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Link href="/" className="emerald-hover-link">
            Home
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <Link
            href={`/category/${product.category.slug}`}
            className="emerald-hover-link"
          >
            {product.category.name}
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <span className="truncate text-foreground">{product.title}</span>
        </nav>

        {/* Main PDP Grid */}
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <PdpGallery images={product.images} productTitle={product.title} />
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/products?brand=${product.brand.slug}`}
                  className="text-xs font-semibold tracking-wider uppercase text-[#6D28D9] hover:text-[#059669] dark:text-[#A78BFA] dark:hover:text-[#10B981]"
                >
                  {product.brand.name}
                </Link>
                {product.isPtaApproved && (
                  <Badge variant="emerald">
                    <CheckCircle2 className="size-3" aria-hidden="true" />
                    PTA Approved
                  </Badge>
                )}
                {product.isFlashDeal && <Badge>Flash Deal</Badge>}
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {product.title}
              </h1>

              <p className="text-sm leading-relaxed text-muted-foreground">
                {product.shortDescription}
              </p>

              {/* Authenticity & Warranty Pills */}
              <div className="flex flex-wrap gap-2 pt-1">
                {product.authenticityTags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    <ShieldCheck
                      className="size-3 text-[#059669] dark:text-[#10B981]"
                      aria-hidden="true"
                    />
                    {TAG_LABELS[tag] ?? tag}
                  </Badge>
                ))}
                <Badge variant="outline">{product.warrantyInfo}</Badge>
              </div>
            </div>

            <ProductPurchasePanel product={product} />

            <div className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-sm font-semibold text-foreground">
                Product Overview
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                {product.description}
              </p>
            </div>
          </div>
        </div>

        <TechSpecsTable specs={product.specs} />

        <ProductReviewsSection
          productId={product.id}
          reviews={product.reviews}
          averageRating={product.averageRating}
          reviewCount={product.reviewCount}
        />
      </div>
    </>
  );
}
