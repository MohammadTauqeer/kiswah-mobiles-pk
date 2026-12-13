import { NextResponse } from "next/server";
import { createSessionCookieForUser, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/schemas/auth.schema";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body: unknown = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          code: "VALIDATION_ERROR",
          message: "Invalid login credentials format.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        passwordHash: true,
      },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { code: "UNAUTHORIZED", message: "Invalid email or password." },
        { status: 401 },
      );
    }

    const passwordMatches = await verifyPassword(
      parsed.data.password,
      user.passwordHash,
    );
    if (!passwordMatches) {
      return NextResponse.json(
        { code: "UNAUTHORIZED", message: "Invalid email or password." },
        { status: 401 },
      );
    }

    await createSessionCookieForUser({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Unable to process login request." },
      { status: 500 },
    );
  }
}
