import { NextResponse } from "next/server";
import { chatRequestSchema } from "@/lib/ai-concierge";
import { createInMemoryRateLimiter, extractClientIp } from "@/lib/rate-limit";
import { AiConciergeService } from "@/services/ai-concierge.service";

const CHAT_RATE_LIMIT_WINDOW_MS = 60_000;
const CHAT_RATE_LIMIT_MAX_REQUESTS = 20;

export const chatIpRateLimiter = createInMemoryRateLimiter({
  windowMs: CHAT_RATE_LIMIT_WINDOW_MS,
  maxRequests: CHAT_RATE_LIMIT_MAX_REQUESTS,
});

export async function POST(request: Request): Promise<NextResponse> {
  const clientIp = extractClientIp(request);
  const rateLimit = chatIpRateLimiter.check(clientIp);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        message:
          "Too many messages sent to Kiswah AI Concierge. Please wait a moment and try again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
          "X-RateLimit-Limit": String(rateLimit.limit),
          "X-RateLimit-Remaining": "0",
        },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: "Invalid JSON request body.",
      },
      { status: 400 },
    );
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message:
          parsed.error.issues[0]?.message ?? "Invalid chat message payload.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const result = await AiConciergeService.chat(parsed.data.messages);
    return NextResponse.json(result, {
      status: 200,
      headers: {
        "X-RateLimit-Limit": String(rateLimit.limit),
        "X-RateLimit-Remaining": String(rateLimit.remaining),
      },
    });
  } catch {
    return NextResponse.json(
      {
        code: "INTERNAL_ERROR",
        message: "Unable to process AI Concierge request right now.",
      },
      { status: 500 },
    );
  }
}
