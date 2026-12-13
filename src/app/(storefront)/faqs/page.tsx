import { HelpCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { SHOP_ADDRESS } from "@/lib/karachi-zones";
import { FaqService } from "@/services/faq.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Store FAQs — Delivery, Store Pickup, Payments & Warranty",
  description: `Answers about flat Rs. 500 Karachi delivery, Rs. 0 Store Pickup at ${SHOP_ADDRESS}, COD, Raast, Easypaisa, JazzCash, and 7-day replacement.`,
};

export default async function FaqsPage(): Promise<React.ReactElement> {
  const faqs = await FaqService.listPublishedFaqs();

  const grouped = new Map<string, typeof faqs>();
  for (const faq of faqs) {
    const bucket = grouped.get(faq.category) ?? [];
    bucket.push(faq);
    grouped.set(faq.category, bucket);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-semibold tracking-wider uppercase text-[#059669] dark:text-[#10B981]">
          Help Center
        </p>
        <h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Everything you need to know about Karachi-only delivery, Korangi
          Crossing Store Pickup, local payments, and authenticity guarantees.
        </p>
      </div>

      {faqs.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <HelpCircle
            className="mx-auto size-10 text-[#6D28D9]"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm text-muted-foreground">
            No published FAQs are currently listed. Visit our Contact page for
            direct assistance.
          </p>
          <Button asChild className="mt-4">
            <Link href="/contact">Contact Store</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-8">
          {Array.from(grouped.entries()).map(([category, items]) => (
            <section key={category} className="space-y-3">
              <h2 className="text-lg font-semibold text-[#059669] dark:text-[#10B981]">
                {category}
              </h2>
              <div className="space-y-3">
                {items.map((item) => (
                  <article
                    key={item.id}
                    className="emerald-hover-surface rounded-xl border border-border bg-card p-5"
                  >
                    <h3 className="text-base font-semibold text-foreground">
                      {item.question}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                      {item.answer}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-6">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Still have questions?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Visit us at {SHOP_ADDRESS} or check our Contact &amp; Pickup page.
          </p>
        </div>
        <Button asChild variant="emerald">
          <Link href="/contact">Visit Shop Details</Link>
        </Button>
      </div>
    </div>
  );
}
