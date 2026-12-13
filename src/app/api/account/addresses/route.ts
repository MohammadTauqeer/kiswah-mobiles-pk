import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { customerAddressSchema } from "@/schemas/auth.schema";

export async function GET(): Promise<NextResponse> {
  try {
    const user = await requireAuth();
    const addresses = await prisma.customerAddress.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ addresses }, { status: 200 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { code: error.code, message: error.message },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Unable to load saved addresses." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const user = await requireAuth();
    const body: unknown = await request.json();
    const parsed = customerAddressSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ??
            "Please provide a valid Karachi address.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      if (parsed.data.isDefault) {
        await tx.customerAddress.updateMany({
          where: { userId: user.id },
          data: { isDefault: false },
        });
      }

      return tx.customerAddress.create({
        data: {
          userId: user.id,
          label: parsed.data.label,
          recipientName: parsed.data.recipientName,
          phone: parsed.data.phone,
          city: "Karachi",
          karachiZone: parsed.data.karachiZone,
          streetAddress: parsed.data.streetAddress,
          isDefault: parsed.data.isDefault,
        },
      });
    });

    return NextResponse.json({ address: created }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { code: error.code, message: error.message },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Unable to save Karachi address." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  try {
    const user = await requireAuth();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { code: "VALIDATION_ERROR", message: "Missing address id." },
        { status: 400 },
      );
    }

    await prisma.customerAddress.deleteMany({
      where: { id, userId: user.id },
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { code: error.code, message: error.message },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Unable to delete saved address." },
      { status: 500 },
    );
  }
}
