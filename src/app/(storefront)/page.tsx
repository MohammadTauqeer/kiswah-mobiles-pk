import * as React from "react";
import { BrandShowcase } from "@/components/storefront/BrandShowcase";
import { FeaturedCategories } from "@/components/storefront/FeaturedCategories";
import { FlashDealsSection } from "@/components/storefront/FlashDealsSection";
import { HeroSlider } from "@/components/storefront/HeroSlider";
import { TrustBar } from "@/components/storefront/TrustBar";
import { BannerService } from "@/services/banner.service";
import { BrandService } from "@/services/brand.service";
import { CategoryService } from "@/services/category.service";
import {
  ProductService,
  type ProductSummaryDTO,
} from "@/services/product.service";

export const dynamic = "force-dynamic";

function selectSmartphoneDeals(
  items: ProductSummaryDTO[],
  count: number,
): ProductSummaryDTO[] {
  const discounted = items.filter((item) => item.discountPercent > 0);
  const regular = items.filter((item) => item.discountPercent <= 0);
  return [...discounted, ...regular].slice(0, count);
}

function selectDiverseBestSellers(
  items: ProductSummaryDTO[],
  count: number,
): ProductSummaryDTO[] {
  const picked: ProductSummaryDTO[] = [];
  const seenCategories = new Set<string>();

  for (const item of items) {
    if (picked.length >= count) {
      break;
    }
    if (!seenCategories.has(item.category.slug)) {
      seenCategories.add(item.category.slug);
      picked.push(item);
    }
  }

  for (const item of items) {
    if (picked.length >= count) {
      break;
    }
    if (!picked.some((p) => p.id === item.id)) {
      picked.push(item);
    }
  }

  return picked;
}

export default async function HomePage(): Promise<React.ReactElement> {
  const [banners, categories, brands, smartphoneCatalog, bestSellerCatalog] =
    await Promise.all([
      BannerService.listActiveBanners(),
      CategoryService.listActiveCategories(),
      BrandService.listActiveBrands(),
      ProductService.searchProducts({
        category: "smartphones",
        sort: "best_selling",
        limit: 18,
      }),
      ProductService.searchProducts({
        sort: "best_selling",
        limit: 24,
      }),
    ]);

  const smartphoneDeals = selectSmartphoneDeals(smartphoneCatalog.items, 5);
  const bestSellers = selectDiverseBestSellers(bestSellerCatalog.items, 5);

  return (
    <div className="pb-12">
      <HeroSlider banners={banners} />
      <TrustBar />
      <FlashDealsSection
        headingId="smartphone-deals-heading"
        badgeLabel="Flash Deals"
        prefix="Grab the best deal on"
        highlight="Smartphones"
        href="/category/smartphones"
        products={smartphoneDeals}
      />
      <FeaturedCategories categories={categories} />
      <BrandShowcase brands={brands} />
      <FlashDealsSection
        headingId="karachi-bestsellers-heading"
        prefix="Best Sellers in"
        highlight="Karachi"
        href="/products?sort=best_selling"
        products={bestSellers}
      />
    </div>
  );
}
