"use client";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { Button } from "@/components/ui/button";
import type { HeroBannerDTO } from "@/services/banner.service";

interface HeroSliderProps {
  banners: HeroBannerDTO[];
}

const SLIDE_DURATION_MS = 6500;

interface SlideAccent {
  kicker: string;
  offerLine: string;
  primaryGlow: string;
  secondaryGlow: string;
}

const DEFAULT_ACCENT: SlideAccent = {
  kicker: "Best Deal Online on Flagships",
  offerLine: "UP TO 20% OFF • PTA Approved & Sealed Box",
  primaryGlow: "bg-[#6D28D9]/30",
  secondaryGlow: "bg-[#10B981]/22",
};

const SLIDE_ACCENTS: readonly SlideAccent[] = [
  DEFAULT_ACCENT,
  {
    kicker: "Authorized GaN & Power Hub",
    offerLine: "UP TO 25% OFF • Anker, Baseus & Ugreen Originals",
    primaryGlow: "bg-[#10B981]/25",
    secondaryGlow: "bg-[#6D28D9]/25",
  },
  {
    kicker: "Karachi Express & Korangi Pickup",
    offerLine: "Flat Rs. 500 Karachi • Rs. 0 Shop No. W125 Pickup",
    primaryGlow: "bg-[#7C3AED]/28",
    secondaryGlow: "bg-[#10B981]/24",
  },
] as const;

export function HeroSlider({ banners }: HeroSliderProps): React.ReactElement {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);

  const slideCount = banners.length;
  const safeIndex = slideCount > 0 ? activeIndex % slideCount : 0;

  const goToSlide = React.useCallback(
    (nextIndex: number) => {
      if (slideCount === 0) {
        return;
      }
      setActiveIndex(((nextIndex % slideCount) + slideCount) % slideCount);
    },
    [slideCount],
  );

  React.useEffect(() => {
    if (slideCount <= 1 || isPaused) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [slideCount, isPaused]);

  if (slideCount === 0) {
    return (
      <section aria-label="Featured store launch" className="mx-auto max-w-7xl px-4 pt-5 pb-4 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl border border-[#27272A] bg-gradient-to-br from-[#141420] via-[#0F0F16] to-[#09090B] px-6 py-10 shadow-[0_20px_50px_rgba(9,9,11,0.18)] dark:border-white/10 dark:shadow-[0_24px_60px_rgba(0,0,0,0.6)] sm:rounded-3xl sm:px-12 sm:py-14">
          <div className="relative z-10 max-w-2xl space-y-4">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#10B981]">
              <span className="size-2 rounded-full bg-[#10B981]" />
              Best Deal Online • Kiswah-Mobiles.PK
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#FAFAFA] sm:text-5xl">
              Genuine Smartphones &amp; Flagship Mobile Gear
            </h1>
            <p className="text-sm text-[#A1A1AA] sm:text-base">
              Flat Rs. 500 Karachi delivery or Rs. 0 Store Pickup at Shop No.
              W125, Bhittai Colony, Korangi Crossing, Karachi.
            </p>
            <Button
              asChild
              size="lg"
              className="h-11 rounded-xl bg-[#6D28D9] px-7 font-semibold text-white hover:bg-[#10B981] hover:text-[#09090B]"
            >
              <Link href="/products">
                Explore All Products
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const current = banners[safeIndex] ?? banners[0];
  if (!current) {
    return <></>;
  }

  const accent = SLIDE_ACCENTS[safeIndex % SLIDE_ACCENTS.length] ?? DEFAULT_ACCENT;

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>): void {
    if (slideCount <= 1) {
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToSlide(safeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goToSlide(safeIndex + 1);
    }
  }

  return (
    <section
      aria-label="Featured promotions"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsPaused(false);
        }
      }}
      onKeyDown={handleKeyDown}
      className="mx-auto max-w-7xl px-4 pt-5 pb-4 sm:px-6"
    >
      <div className="relative">
        {/* Sleek Rounded Wide Banner Container — Always High-Contrast Dark Obsidian Showcase */}
        <div className="relative overflow-hidden rounded-2xl border border-[#27272A] bg-gradient-to-br from-[#141420] via-[#0F0F16] to-[#09090B] shadow-[0_20px_50px_rgba(9,9,11,0.18)] dark:border-white/10 dark:shadow-[0_24px_60px_rgba(0,0,0,0.6)] sm:rounded-3xl">
          {/* Geometric Concentric Background Arcs + Ambient Spotlights */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div
              className={`absolute -top-24 right-[8%] h-[380px] w-[380px] rounded-full blur-[120px] transition-colors duration-700 ${accent.primaryGlow}`}
            />
            <div
              className={`absolute -bottom-24 left-[12%] h-[300px] w-[300px] rounded-full blur-[120px] transition-colors duration-700 ${accent.secondaryGlow}`}
            />
            <div className="absolute -top-36 -right-20 size-[460px] rounded-full border border-white/[0.06] bg-white/[0.015]" />
            <div className="absolute -top-20 -right-4 size-[340px] rounded-full border border-[#6D28D9]/20" />
            <div className="absolute -bottom-28 right-12 size-[260px] rounded-full border border-[#10B981]/15" />
          </div>

          {/* Split Content Stage */}
          <div className="relative z-10 grid items-center gap-6 px-6 py-8 sm:px-12 sm:py-10 lg:grid-cols-12 lg:gap-8 lg:px-14 lg:py-11">
            {/* Left-Aligned Headline, Offer Copy, CTA & Bottom-Left Pill Pagination */}
            <div className="flex min-w-0 flex-col items-start space-y-4 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1 text-xs font-medium text-[#D4D4D8] backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-[#10B981]" />
                <span>{accent.kicker}</span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-[#FAFAFA] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.1]">
                {current.title}
              </h1>

              <p className="text-sm font-semibold tracking-wide text-[#10B981] sm:text-base">
                {accent.offerLine}
              </p>

              {current.subtitle && (
                <p className="max-w-lg text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                  {current.subtitle}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  asChild
                  size="lg"
                  className="h-11 rounded-xl bg-[#6D28D9] px-6 text-sm font-semibold text-white shadow-[0_0_24px_rgba(109,40,217,0.45)] transition-all duration-200 hover:bg-[#10B981] hover:text-[#09090B] hover:shadow-[0_0_28px_rgba(16,185,129,0.45)]"
                >
                  <Link href={current.ctaHref}>
                    {current.ctaLabel}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>

                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-[#D4D4D8]">
                  <ShieldCheck
                    className="size-3.5 text-[#10B981]"
                    aria-hidden="true"
                  />
                  100% Original Sealed
                </span>
              </div>

              {/* Bottom-Left Pill Pagination Dots */}
              {slideCount > 1 && (
                <div
                  className="flex items-center gap-2 pt-3"
                  role="tablist"
                  aria-label="Banner slides"
                >
                  {banners.map((banner, idx) => {
                    const isActive = idx === safeIndex;
                    return (
                      <button
                        key={banner.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Slide ${idx + 1}: ${banner.title}`}
                        onClick={() => goToSlide(idx)}
                        className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                          isActive
                            ? "w-7 bg-[#10B981] shadow-[0_0_12px_rgba(16,185,129,0.55)]"
                            : "w-2 bg-white/30 hover:bg-white/60"
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right-Aligned Studio-Lit Smartwatch / Smartphone Cutout */}
            <div className="group relative min-w-0 lg:col-span-6">
              <div className="relative mx-auto aspect-[16/10] w-full max-w-[520px] transition-transform duration-500 ease-out group-hover:-translate-y-1 motion-reduce:transition-none">
                {banners.map((banner, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <div
                      key={banner.id}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 transition-all duration-500 ease-out motion-reduce:transition-none ${
                        isActive
                          ? "z-10 scale-100 opacity-100"
                          : "pointer-events-none z-0 scale-[0.96] opacity-0"
                      }`}
                    >
                      <Image
                        src={banner.imageUrl}
                        alt={isActive ? banner.title : ""}
                        fill
                        priority={idx === 0}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.8)]"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Floating Circular Left / Right Arrow Controls Straddling Edges */}
        {slideCount > 1 && (
          <>
            <button
              type="button"
              onClick={() => goToSlide(safeIndex - 1)}
              aria-label="Previous banner"
              className="absolute top-1/2 left-2 z-20 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-background bg-white/95 text-[#09090B] shadow-[0_8px_24px_rgba(9,9,11,0.2)] ring-1 ring-border backdrop-blur-md transition-all duration-200 hover:bg-[#10B981] hover:text-white hover:ring-[#10B981] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] dark:bg-[#18181F]/95 dark:text-[#FAFAFA] dark:shadow-[0_8px_24px_rgba(0,0,0,0.65)] dark:ring-white/15 dark:hover:text-[#09090B] sm:-left-5 sm:size-11"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => goToSlide(safeIndex + 1)}
              aria-label="Next banner"
              className="absolute top-1/2 right-2 z-20 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-background bg-white/95 text-[#09090B] shadow-[0_8px_24px_rgba(9,9,11,0.2)] ring-1 ring-border backdrop-blur-md transition-all duration-200 hover:bg-[#10B981] hover:text-white hover:ring-[#10B981] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] dark:bg-[#18181F]/95 dark:text-[#FAFAFA] dark:shadow-[0_8px_24px_rgba(0,0,0,0.65)] dark:ring-white/15 dark:hover:text-[#09090B] sm:-right-5 sm:size-11"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </section>
  );
}
