import { MapPin, Phone, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { KiswahLogoMark } from "@/components/brand/KiswahLogoMark";
import {
  DEFAULT_KARACHI_DELIVERY_FEE_PKR,
  SHOP_ADDRESS,
  SHOP_NAME,
} from "@/lib/karachi-zones";
import type { CategoryDTO } from "@/services/category.service";

interface FooterProps {
  categories: CategoryDTO[];
}

export function Footer({ categories }: FooterProps): React.ReactElement {
  return (
    <footer className="relative border-t border-[#047857] bg-gradient-to-br from-[#065F46] via-[#047857] to-[#059669] text-emerald-50 dark:border-[#27272A] dark:bg-none dark:bg-[#09090B] dark:text-[#D4D4D8]">
      {/* Top Emerald/Purple Gradient Hairline */}
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-[#6D28D9]/60"
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Store Identity & Physical Shop Address */}
          <div className="space-y-4">
            <Link
              href="/"
              className="group inline-flex items-center gap-2.5 text-lg font-bold text-white transition-colors hover:text-[#A7F3D0] dark:text-[#FAFAFA] dark:hover:text-[#10B981]"
            >
              <KiswahLogoMark
                size={34}
                className="transition-transform duration-200 group-hover:scale-105"
              />
              <span>
                Kiswah-Mobiles
                <span className="text-[#A7F3D0] dark:text-[#10B981]">.PK</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-emerald-100/90 dark:text-[#A1A1AA]">
              100% original PTA-approved smartphones, wireless earbuds, GaN fast
              chargers, power banks, and mobile accessories in Karachi.
            </p>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-sm backdrop-blur-xs dark:border-[#27272A] dark:bg-[#111116]">
              <p className="flex items-start gap-2.5 font-medium text-white dark:text-[#FAFAFA]">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-[#6EE7B7] dark:text-[#10B981]"
                  aria-hidden="true"
                />
                <span>{SHOP_ADDRESS}</span>
              </p>
              <p className="mt-2.5 flex items-center gap-2.5 text-xs text-emerald-100/90 dark:text-[#A1A1AA]">
                <Phone
                  className="size-3.5 text-[#6EE7B7] dark:text-[#10B981]"
                  aria-hidden="true"
                />
                <span>Support: +92-300-2450125</span>
              </p>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h2 className="mb-4 inline-block border-b-2 border-[#34D399] pb-1.5 text-sm font-bold tracking-wider uppercase text-white dark:border-[#10B981] dark:text-[#FAFAFA]">
              Most Popular Categories
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/products"
                  className="text-emerald-100/90 transition-colors hover:text-white hover:underline dark:text-[#A1A1AA] dark:hover:text-[#10B981] dark:hover:no-underline"
                >
                  All Products
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="text-emerald-100/90 transition-colors hover:text-white hover:underline dark:text-[#A1A1AA] dark:hover:text-[#10B981] dark:hover:no-underline"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h2 className="mb-4 inline-block border-b-2 border-[#34D399] pb-1.5 text-sm font-bold tracking-wider uppercase text-white dark:border-[#10B981] dark:text-[#FAFAFA]">
              Customer Services
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/track-order"
                  className="text-emerald-100/90 transition-colors hover:text-white hover:underline dark:text-[#A1A1AA] dark:hover:text-[#10B981] dark:hover:no-underline"
                >
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="text-emerald-100/90 transition-colors hover:text-white hover:underline dark:text-[#A1A1AA] dark:hover:text-[#10B981] dark:hover:no-underline"
                >
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link
                  href="/faqs"
                  className="text-emerald-100/90 transition-colors hover:text-white hover:underline dark:text-[#A1A1AA] dark:hover:text-[#10B981] dark:hover:no-underline"
                >
                  Store FAQs &amp; Warranty
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-emerald-100/90 transition-colors hover:text-white hover:underline dark:text-[#A1A1AA] dark:hover:text-[#10B981] dark:hover:no-underline"
                >
                  Store Pickup &amp; Location
                </Link>
              </li>
              <li>
                <Link
                  href="/account"
                  className="text-emerald-100/90 transition-colors hover:text-white hover:underline dark:text-[#A1A1AA] dark:hover:text-[#10B981] dark:hover:no-underline"
                >
                  Customer Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Delivery & Payments Policy */}
          <div className="space-y-4">
            <h2 className="inline-block border-b-2 border-[#34D399] pb-1.5 text-sm font-bold tracking-wider uppercase text-white dark:border-[#10B981] dark:text-[#FAFAFA]">
              Karachi Delivery &amp; Payments
            </h2>
            <div className="space-y-3 rounded-2xl border border-white/15 bg-white/10 p-4 text-xs leading-relaxed text-emerald-100/95 backdrop-blur-xs dark:border-[#27272A] dark:bg-[#111116] dark:text-[#A1A1AA]">
              <p className="flex items-start gap-2.5">
                <Truck
                  className="mt-0.5 size-4 shrink-0 text-[#6EE7B7] dark:text-[#10B981]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-white dark:text-[#FAFAFA]">
                    Karachi Local Delivery:
                  </strong>{" "}
                  Flat Rs. {DEFAULT_KARACHI_DELIVERY_FEE_PKR} across supported
                  Karachi zones (Bhittai Colony, Korangi Crossing, DHA, Clifton,
                  Gulshan &amp; more). No free delivery or outside-Karachi
                  shipping.
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-0.5 size-4 shrink-0 text-[#DDD6FE] dark:text-[#A78BFA]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-white dark:text-[#FAFAFA]">
                    Store Pickup (Rs. 0):
                  </strong>{" "}
                  Collect free at {SHOP_ADDRESS}. Pay via COD, Bank Transfer,
                  Raast, Easypaisa, or JazzCash.
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-emerald-100/80 dark:border-[#27272A] dark:text-[#71717A] sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {SHOP_NAME}. All rights reserved.
          </p>
          <p className="text-center text-emerald-50 dark:text-[#A1A1AA]">
            Pickup Counter: {SHOP_ADDRESS}
          </p>
        </div>
      </div>
    </footer>
  );
}
