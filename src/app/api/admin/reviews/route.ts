import { NextRequest, NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const filter = request.nextUrl.searchParams.get("status");

    const where =
      filter === "pending"
        ? { isApproved: false }
        : filter === "approved"
          ? { isApproved: true }
          : {};

    const reviews = await prisma.productReview.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        product: {
          select: { id: true, title: true, slug: true },
        },
      },
    });

    return NextResponse.json(
      {
        reviews: reviews.map((rev) => ({
          id: rev.id,
          productId: rev.productId,
          productTitle: rev.product.title,
          productSlug: rev.product.slug,
          authorName: rev.authorName,
          rating: rev.rating,
          comment: rev.comment,
          isVerifiedPurchase: rev.isVerifiedPurchase,
          isApproved: rev.isApproved,
          createdAt: rev.createdAt.toISOString(),
        })),
      },
      { status: 200 },
    );
  } catch (error) {
    return handleAdminApiError(error, "Unable to list customer reviews.");
  }
}
