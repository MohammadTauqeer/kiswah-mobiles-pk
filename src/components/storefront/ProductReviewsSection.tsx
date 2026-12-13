"use client";

import { CheckCircle2, MessageSquarePlus, Star } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ProductReviewDTO } from "@/services/product.service";

interface ProductReviewsSectionProps {
  productId: string;
  reviews: ProductReviewDTO[];
  averageRating: number;
  reviewCount: number;
}

export function ProductReviewsSection({
  productId,
  reviews,
  averageRating,
  reviewCount,
}: ProductReviewsSectionProps): React.ReactElement {
  const [authorName, setAuthorName] = React.useState("");
  const [rating, setRating] = React.useState<number>(5);
  const [comment, setComment] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          authorName,
          rating,
          comment,
        }),
      });

      const data: unknown = await res.json();
      if (!res.ok) {
        const msg =
          typeof data === "object" &&
          data !== null &&
          "message" in data &&
          typeof data.message === "string"
            ? data.message
            : "Could not submit review.";
        toast.error(msg);
        return;
      }

      toast.success(
        "Thank you! Your review has been submitted for authenticity verification.",
      );
      setAuthorName("");
      setRating(5);
      setComment("");
    } catch {
      toast.error("Network error while submitting review.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="reviews-heading" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2 id="reviews-heading" className="text-xl font-bold text-foreground">
            Customer Reviews
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {reviewCount > 0
              ? `Average ${averageRating} / 5 across ${reviewCount} verified review(s)`
              : "Be the first Karachi shopper to review this genuine product."}
          </p>
        </div>

        {reviewCount > 0 && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2">
            <Star
              className="size-5 fill-[#10B981] text-[#10B981]"
              aria-hidden="true"
            />
            <span className="font-mono text-lg font-bold text-foreground">
              {averageRating}
            </span>
            <span className="text-xs text-muted-foreground">/ 5</span>
          </div>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {reviews.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
              No published reviews yet. Verified customer feedback appears here
              once approved by our team.
            </div>
          ) : (
            reviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-xl border border-border bg-card p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {rev.authorName}
                    </span>
                    {rev.isVerifiedPurchase && (
                      <Badge variant="emerald">
                        <CheckCircle2 className="size-3" aria-hidden="true" />
                        Verified Buyer
                      </Badge>
                    )}
                  </div>
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`${rev.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }, (_, idx) => (
                      <Star
                        key={idx}
                        className={`size-3.5 ${
                          idx < rev.rating
                            ? "fill-[#10B981] text-[#10B981]"
                            : "text-[#D4D4D8] dark:text-[#27272A]"
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
                  {rev.comment}
                </p>
              </article>
            ))
          )}
        </div>

        {/* Review Submission Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-border bg-card p-5 lg:col-span-5"
        >
          <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <MessageSquarePlus
              className="size-4 text-[#059669] dark:text-[#10B981]"
              aria-hidden="true"
            />
            Write a Review
          </h3>

          <div className="space-y-2">
            <Label htmlFor="review-author">Your Name</Label>
            <Input
              id="review-author"
              required
              minLength={2}
              maxLength={80}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="e.g., Hamza Siddiqui"
            />
          </div>

          <div className="space-y-2">
            <Label>Rating</Label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((score) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => setRating(score)}
                  aria-label={`Rate ${score} star${score > 1 ? "s" : ""}`}
                  className="rounded-md p-1 transition-transform hover:scale-110 cursor-pointer"
                >
                  <Star
                    className={`size-6 ${
                      score <= rating
                        ? "fill-[#10B981] text-[#10B981]"
                        : "text-[#D4D4D8] dark:text-[#3F3F46]"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="review-comment">Your Experience</Label>
            <Textarea
              id="review-comment"
              required
              minLength={5}
              maxLength={1000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share build quality, charging speed, or PTA verification feedback..."
            />
          </div>

          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? "Submitting Review..." : "Submit Review"}
          </Button>
        </form>
      </div>
    </section>
  );
}
