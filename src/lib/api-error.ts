import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "@/lib/auth";
import { OrderDomainError } from "@/services/order.service";

export function handleAdminApiError(
  error: unknown,
  fallbackMessage = "Unable to process admin request.",
): NextResponse {
  if (error instanceof AuthError) {
    return NextResponse.json(
      { code: error.code, message: error.message },
      { status: error.status },
    );
  }

  if (error instanceof OrderDomainError) {
    return NextResponse.json(
      { code: error.code, message: error.message },
      { status: error.status },
    );
  }

  if (error instanceof ZodError) {
    const firstIssue = error.issues[0];
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: firstIssue?.message ?? "Invalid request payload.",
        fieldErrors: error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return NextResponse.json(
        {
          code: "CONFLICT",
          message:
            "A record with this unique identifier (slug, SKU, or code) already exists.",
        },
        { status: 409 },
      );
    }
    if (error.code === "P2025") {
      return NextResponse.json(
        {
          code: "NOT_FOUND",
          message: "The requested record was not found.",
        },
        { status: 404 },
      );
    }
  }

  return NextResponse.json(
    { code: "INTERNAL_ERROR", message: fallbackMessage },
    { status: 500 },
  );
}
