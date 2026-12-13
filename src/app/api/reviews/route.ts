import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createReviewSchema } from "@/schemas/catalog.schema";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body: unknown = await request.json();
    const parsed = createReviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          code: "VALIDATION_ERROR",
          message: "Please provide a valid name, rating, and review comment.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: parsed.data.productId },
      select: { id: true, status: true },
    });

    if (!product || product.status !== "PUBLISHED") {
      return NextResponse.json(
        { code: "NOT_FOUND", message: "Product not found." },
        { status: 404 },
      );
    }

    const user = await getCurrentUser();
    let isVerifiedPurchase = false;

    if (user) {
      const deliveredMatch = await prisma.orderItem.findFirst({
        where: {
          productId: product.id,
          order: {
            userId: user.id,
            status: "DELIVERED",
          },
        },
        select: { id: true },
      });
      isVerifiedPurchase = deliveredMatch !== null;
    }

    const review = await prisma.productReview.create({
      data: {
        productId: product.id,
        userId: user?.id ?? null,
        authorName: parsed.data.authorName,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        isVerifiedPurchase,
        isApproved: false,
      },
      select: {
        id: true,
        isApproved: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        review,
        message: "Review submitted for moderation.",
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Unable to submit product review." },
      { status: 500 },
    );
  }
}
