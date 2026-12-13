import { NextResponse } from "next/server";
import { z } from "zod";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AuditService } from "@/services/audit.service";

const moderateReviewSchema = z.object({
  isApproved: z.boolean(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = moderateReviewSchema.parse(body);

    const updated = await prisma.$transaction(async (tx) => {
      const review = await tx.productReview.update({
        where: { id },
        data: { isApproved: parsed.isApproved },
        include: {
          product: { select: { id: true, title: true, slug: true } },
        },
      });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: parsed.isApproved ? "REVIEW_APPROVED" : "REVIEW_HIDDEN",
          entityType: "ProductReview",
          entityId: review.id,
          summary: `${parsed.isApproved ? "Approved" : "Hidden"} review by ${review.authorName} on "${review.product.title}"`,
        },
        tx,
      );

      return review;
    });

    return NextResponse.json(
      {
        review: {
          id: updated.id,
          productId: updated.productId,
          productTitle: updated.product.title,
          productSlug: updated.product.slug,
          authorName: updated.authorName,
          rating: updated.rating,
          comment: updated.comment,
          isVerifiedPurchase: updated.isVerifiedPurchase,
          isApproved: updated.isApproved,
          createdAt: updated.createdAt.toISOString(),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    return handleAdminApiError(error, "Unable to moderate review.");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;

    await prisma.$transaction(async (tx) => {
      const review = await tx.productReview.delete({
        where: { id },
        include: { product: { select: { title: true } } },
      });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "REVIEW_DELETED",
          entityType: "ProductReview",
          entityId: id,
          summary: `Deleted review by ${review.authorName} on "${review.product.title}"`,
        },
        tx,
      );
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to delete review.");
  }
}
