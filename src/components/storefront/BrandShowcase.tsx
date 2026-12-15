"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { SectionHeader } from "@/components/storefront/SectionHeader";
import type { BrandDTO } from "@/services/brand.service";

interface BrandShowcaseProps {
  brands: BrandDTO[];
}

interface BrandCardVisual {
  surfaceClass: string;
  circleClass: string;
  badgeClass: string;
  offerText: string;
  deviceImage: string;
  monogram: string;
}

const DEFAULT_BRAND_VISUAL: BrandCardVisual = {
  surfaceClass:
    "from-[#F4F5F7] via-[#F9FAFB] to-[#FFFFFF] dark:from-[#1A1A26] dark:via-[#111118] dark:to-[#0B0B10]",
  circleClass:
    "bg-[#6D28D9]/10 border-[#6D28D9]/20 dark:bg-[#6D28D9]/20 dark:border-[#6D28D9]/35",
  badgeClass: "bg-[#6D28D9] text-white",
  offerText: "UP TO 25% OFF",
  deviceImage: "/seed-images/category-smartphones.webp",
  monogram: "KM",
};

const BRAND_VISUAL_MAP: Record<string, BrandCardVisual> = {
  apple: {
    surfaceClass:
      "from-[#F5F3FF] via-[#FAF8FF] to-[#FFFFFF] dark:from-[#201C2E] dark:via-[#14131D] dark:to-[#0B0B10]",
    circleClass:
      "bg-[#6D28D9]/10 border-[#6D28D9]/20 dark:bg-[#6D28D9]/22 dark:border-[#A78BFA]/30",
    badgeClass: "bg-[#6D28D9] text-white",
    offerText: "UP TO 20% OFF",
    deviceImage: "/seed-images/product-smartphone-apple.webp",
    monogram: "AP",
  },
  samsung: {
    surfaceClass:
      "from-[#ECFDF5] via-[#F4FBF8] to-[#FFFFFF] dark:from-[#15222C] dark:via-[#101620] dark:to-[#0B0B10]",
    circleClass:
      "bg-[#10B981]/12 border-[#10B981]/25 dark:bg-[#10B981]/18 dark:border-[#10B981]/30",
    badgeClass: "bg-[#10B981] text-white dark:text-[#09090B]",
    offerText: "UP TO 25% OFF",
    deviceImage: "/seed-images/product-smartphone-samsung.webp",
    monogram: "SM",
  },
  xiaomi: {
    surfaceClass:
      "from-[#F5F3FF] via-[#FAF8FF] to-[#FFFFFF] dark:from-[#221A2A] dark:via-[#15121B] dark:to-[#0B0B10]",
    circleClass:
      "bg-[#6D28D9]/10 border-[#6D28D9]/20 dark:bg-[#6D28D9]/22 dark:border-[#6D28D9]/35",
    badgeClass: "bg-[#6D28D9] text-white",
    offerText: "UP TO 25% OFF",
    deviceImage: "/seed-images/product-smartphone-xiaomi.webp",
    monogram: "MI",
  },
  anker: {
    surfaceClass:
      "from-[#ECFDF5] via-[#F4FBF8] to-[#FFFFFF] dark:from-[#112520] dark:via-[#0F1817] dark:to-[#0B0B10]",
    circleClass:
      "bg-[#10B981]/12 border-[#10B981]/25 dark:bg-[#10B981]/20 dark:border-[#10B981]/35",
    badgeClass: "bg-[#10B981] text-white dark:text-[#09090B]",
    offerText: "UP TO 25% OFF",
    deviceImage: "/seed-images/category-chargers-cables.webp",
    monogram: "AK",
  },
  baseus: {
    surfaceClass:
      "from-[#F5F3FF] via-[#FAF8FF] to-[#FFFFFF] dark:from-[#211A2E] dark:via-[#14121D] dark:to-[#0B0B10]",
    circleClass:
      "bg-[#7C3AED]/10 border-[#7C3AED]/20 dark:bg-[#7C3AED]/20 dark:border-[#A78BFA]/30",
    badgeClass: "bg-[#6D28D9] text-white",
    offerText: "UP TO 25% OFF",
    deviceImage: "/seed-images/product-earbuds-baseus.webp",
    monogram: "BS",
  },
  joyroom: {
    surfaceClass:
      "from-[#ECFDF5] via-[#F4FBF8] to-[#FFFFFF] dark:from-[#142321] dark:via-[#101818] dark:to-[#0B0B10]",
    circleClass:
      "bg-[#10B981]/12 border-[#10B981]/25 dark:bg-[#10B981]/20 dark:border-[#10B981]/30",
    badgeClass: "bg-[#10B981] text-white dark:text-[#09090B]",
    offerText: "UP TO 25% OFF",
    deviceImage: "/seed-images/product-powerbank-joyroom.webp",
    monogram: "JR",
  },
  audionic: {
    surfaceClass:
      "from-[#ECFDF5] via-[#F4FBF8] to-[#FFFFFF] dark:from-[#162420] dark:via-[#111716] dark:to-[#0B0B10]",
    circleClass:
      "bg-[#10B981]/12 border-[#10B981]/25 dark:bg-[#10B981]/20 dark:border-[#10B981]/30",
    badgeClass: "bg-[#10B981] text-white dark:text-[#09090B]",
    offerText: "UP TO 25% OFF",
    deviceImage: "/seed-images/product-earbuds-audionic.webp",
    monogram: "AD",
  },
  ugreen: {
    surfaceClass:
      "from-[#F4F5F7] via-[#F9FAFB] to-[#FFFFFF] dark:from-[#1B1D2C] dark:via-[#12131C] dark:to-[#0B0B10]",
    circleClass:
      "bg-[#6D28D9]/10 border-[#6D28D9]/20 dark:bg-[#6D28D9]/22 dark:border-[#6D28D9]/35",
    badgeClass: "bg-[#6D28D9] text-white",
    offerText: "UP TO 25% OFF",
    deviceImage: "/seed-images/product-charger-ugreen.webp",
    monogram: "UG",
  },
};

const BRANDS_PER_PAGE = 3;

export function BrandShowcase({
  brands,
}: BrandShowcaseProps): React.ReactElement {
  const featured = brands.filter((b) => b.isFeatured);
  const pageCount = Math.max(1, Math.ceil(featured.length / BRANDS_PER_PAGE));
  const [activePage, setActivePage] = React.useState(0);

  if (featured.length === 0) {
    return <></>;
  }

  const safePage = activePage % pageCount;
  const start = safePage * BRANDS_PER_PAGE;
  const visibleBrands = featured.slice(start, start + BRANDS_PER_PAGE);

  // Fill 3 slots cleanly on last page if fewer than 3 remain
  const displayBrands =
    visibleBrands.length < BRANDS_PER_PAGE && featured.length >= BRANDS_PER_PAGE
      ? featured.slice(featured.length - BRANDS_PER_PAGE)
      : visibleBrands;

  return (
    <section
      aria-labelledby="brand-showcase-heading"
      className="mx-auto max-w-7xl px-4 py-7 sm:px-6"
    >
      <SectionHeader
        headingId="brand-showcase-heading"
        prefix="Top"
        highlight="Electronics Brands"
        href="/products"
        linkLabel="View All"
      />

      <div className="relative">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {displayBrands.map((brand) => {
            const visual = BRAND_VISUAL_MAP[brand.slug] ?? DEFAULT_BRAND_VISUAL;
            return (
              <Link
                key={brand.id}
                href={`/products?brand=${brand.slug}`}
                className={`emerald-hover-surface group relative flex min-h-[184px] items-center justify-between overflow-hidden rounded-2xl border border-border bg-gradient-to-br p-5 ${visual.surfaceClass}`}
              >
                {/* Decorative Top-Right Circle Backdrop */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-10 -right-10 size-48 rounded-full border ${visual.circleClass} transition-transform duration-300 group-hover:scale-110`}
                />

                {/* Left: Brand Pill, Logo Badge, Offer Tag */}
                <div className="relative z-10 flex max-w-[58%] flex-col items-start justify-between gap-3">
                  <span className="rounded-md border border-border bg-card/90 px-2.5 py-1 text-[11px] font-bold tracking-widest uppercase text-foreground shadow-xs dark:border-white/12 dark:bg-[#09090B]/75 dark:text-[#E4E4E7]">
                    {brand.name}
                  </span>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold tracking-wider shadow-md ${visual.badgeClass}`}
                    >
                      {visual.monogram}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">
                        {brand.name} Official
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {brand.productCount} Genuine SKUs
                      </p>
                    </div>
                  </div>

                  <p className="text-base font-extrabold tracking-tight text-foreground transition-colors group-hover:text-[#059669] dark:group-hover:text-[#10B981] sm:text-lg">
                    {visual.offerText}
                  </p>
                </div>

                {/* Right: Angled Studio Device Cutout */}
                <div className="relative z-10 flex h-32 w-[42%] shrink-0 items-center justify-center sm:h-36">
                  <div className="relative h-full w-full rotate-[-8deg] transition-transform duration-300 group-hover:rotate-[-2deg] group-hover:scale-105">
                    <Image
                      src={visual.deviceImage}
                      alt={`${brand.name} flagship hardware`}
                      fill
                      sizes="(max-width: 768px) 45vw, 180px"
                      className="object-contain drop-shadow-[0_12px_18px_rgba(9,9,11,0.18)] dark:drop-shadow-[0_14px_24px_rgba(0,0,0,0.7)]"
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Bottom Pagination Dots + Compact Prev/Next */}
        {pageCount > 1 && (
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                setActivePage((prev) => (prev - 1 + pageCount) % pageCount)
              }
              aria-label="Previous brand group"
              className="flex size-7 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-[#10B981] hover:text-[#059669] dark:hover:text-[#10B981]"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>

            <div
              className="flex items-center gap-2"
              role="tablist"
              aria-label="Brand showcase pages"
            >
              {Array.from({ length: pageCount }, (_, idx) => {
                const isActive = idx === safePage;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Brand page ${idx + 1}`}
                    onClick={() => setActivePage(idx)}
                    className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                      isActive
                        ? "w-6 bg-[#10B981]"
                        : "w-2 bg-[#D4D4D8] hover:bg-[#A1A1AA] dark:bg-white/25 dark:hover:bg-white/50"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setActivePage((prev) => (prev + 1) % pageCount)}
              aria-label="Next brand group"
              className="flex size-7 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-[#10B981] hover:text-[#059669] dark:hover:text-[#10B981]"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
