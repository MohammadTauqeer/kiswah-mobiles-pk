import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "ksw_session" as const;
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type SessionUserRole =
  | "CUSTOMER"
  | "ORDER_MANAGER"
  | "CATALOG_MANAGER"
  | "SUPER_ADMIN";

export type AdminRole = Exclude<SessionUserRole, "CUSTOMER">;

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: SessionUserRole;
}

const ADMIN_ROLES: ReadonlySet<SessionUserRole> = new Set([
  "SUPER_ADMIN",
  "CATALOG_MANAGER",
  "ORDER_MANAGER",
]);

function getJwtSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET environment variable must be configured with at least 32 characters.",
    );
  }
  return new TextEncoder().encode(secret);
}

export function isAdminRole(role: SessionUserRole): role is AdminRole {
  return ADMIN_ROLES.has(role);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }

    const validRoles: readonly SessionUserRole[] = [
      "CUSTOMER",
      "ORDER_MANAGER",
      "CATALOG_MANAGER",
      "SUPER_ADMIN",
    ];
    if (!validRoles.includes(payload.role as SessionUserRole)) {
      return null;
    }

    return {
      userId: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role as SessionUserRole,
    };
  } catch {
    return null;
  }
}
