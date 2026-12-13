"use client";

import { ZoomIn } from "lucide-react";
import Image from "next/image";
import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ProductImageDTO } from "@/services/product.service";

interface PdpGalleryProps {
  images: ProductImageDTO[];
  productTitle: string;
}

export function PdpGallery({
  images,
  productTitle,
}: PdpGalleryProps): React.ReactElement {
  const safeImages =
    images.length > 0
      ? images
      : [
          {
            id: "fallback",
            url: "/seed-images/category-smartphones.webp",
            alt: productTitle,
            sortOrder: 0,
            isPrimary: true,
          },
        ];

  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [zoomOpen, setZoomOpen] = React.useState(false);
  const [hoverOrigin, setHoverOrigin] = React.useState<{
    x: number;
    y: number;
  } | null>(null);

  const activeImage = safeImages[selectedIndex] ?? safeImages[0];
  if (!activeImage) {
    return <></>;
  }

  function handleMouseMove(e: React.MouseEvent<HTMLButtonElement>): void {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setHoverOrigin({ x, y });
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setZoomOpen(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverOrigin(null)}
        aria-label={`Zoom ${activeImage.alt}`}
        className="emerald-hover-surface group relative block aspect-square w-full overflow-hidden rounded-2xl border border-border bg-stage dark:bg-card cursor-zoom-in"
      >
        <Image
          src={activeImage.url}
          alt={activeImage.alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          style={
            hoverOrigin
              ? {
                  transformOrigin: `${hoverOrigin.x}% ${hoverOrigin.y}%`,
                  transform: "scale(1.22)",
                }
              : undefined
          }
          className="object-cover transition-transform duration-200"
        />
        <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-card/90 px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors group-hover:border-[#10B981] group-hover:text-[#059669] dark:bg-[#09090B]/90 dark:group-hover:text-[#10B981]">
          <ZoomIn className="size-3.5" aria-hidden="true" />
          Click to Zoom
        </span>
      </button>

      {safeImages.length > 1 && (
        <div
          className="grid grid-cols-4 gap-2.5 sm:grid-cols-5"
          role="listbox"
          aria-label="Product image gallery thumbnails"
        >
          {safeImages.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              role="option"
              aria-selected={idx === selectedIndex}
              onClick={() => setSelectedIndex(idx)}
              className={`relative aspect-square overflow-hidden rounded-xl border bg-stage dark:bg-card transition-all cursor-pointer ${
                idx === selectedIndex
                  ? "border-[#10B981] ring-2 ring-[#10B981]/30"
                  : "border-border hover:border-[#6D28D9]"
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt}
                fill
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-w-3xl bg-background">
          <DialogHeader>
            <DialogTitle>{productTitle}</DialogTitle>
            <DialogDescription>{activeImage.alt}</DialogDescription>
          </DialogHeader>
          <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-border bg-stage dark:bg-card">
            <Image
              src={activeImage.url}
              alt={activeImage.alt}
              fill
              sizes="800px"
              className="object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
