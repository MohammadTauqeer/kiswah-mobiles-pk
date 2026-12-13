import { NextRequest } from "next/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { GET as getAuditLogs } from "@/app/api/admin/audit-logs/route";
import { GET as getAdminCustomers } from "@/app/api/admin/customers/route";
import { GET as getAdminOrders } from "@/app/api/admin/orders/route";
import { GET as getAdminProducts } from "@/app/api/admin/products/route";
import { GET as getAdminSettings } from "@/app/api/admin/settings/route";
import { AuthError, hashPassword, requireAdminRole } from "@/lib/auth";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  type SessionUserRole,
} from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { middleware } from "@/middleware";
import { AuditService } from "@/services/audit.service";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value !== undefined ? { name, value } : undefined;
    },
    set: (name: string, value: string) => {
      if (value === "") {
        cookieJar.delete(name);
      } else {
        cookieJar.set(name, value);
      }
    },
  }),
}));

interface TestUserRecord {
  id: string;
  email: string;
  name: string;
  role: SessionUserRole;
}

describe("RBAC route protection and AuditLog guards", () => {
  const createdUserIds: string[] = [];
  const createdAuditIds: string[] = [];
  let superAdmin: TestUserRecord;
  let catalogManager: TestUserRecord;
  let orderManager: TestUserRecord;
  let customerUser: TestUserRecord;

  async function setSessionCookieFor(user: TestUserRecord | null): Promise<void> {
    cookieJar.clear();
    if (!user) {
      return;
    }
    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
    cookieJar.set(SESSION_COOKIE_NAME, token);
  }

  beforeAll(async () => {
    const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const passwordHash = await hashPassword("TestPass123!");

    const existingSuperAdmin = await prisma.user.findFirst({
      where: { role: "SUPER_ADMIN", isActive: true },
      select: { id: true, email: true, name: true, role: true },
    });
    if (!existingSuperAdmin) {
      throw new Error("Seeded SUPER_ADMIN user is required for RBAC tests.");
    }
    superAdmin = existingSuperAdmin;

    const createRoleUser = async (
      role: SessionUserRole,
      label: string,
    ): Promise<TestUserRecord> => {
      const u = await prisma.user.create({
        data: {
          name: `Test ${label}`,
          email: `rbac-${label.toLowerCase()}-${suffix}@kiswah-test.pk`,
          phone: "03001234567",
          passwordHash,
          role,
          isActive: true,
        },
        select: { id: true, email: true, name: true, role: true },
      });
      createdUserIds.push(u.id);
      return u;
    };

    catalogManager = await createRoleUser("CATALOG_MANAGER", "Catalog");
    orderManager = await createRoleUser("ORDER_MANAGER", "Order");
    customerUser = await createRoleUser("CUSTOMER", "Customer");
  });

  afterAll(async () => {
    cookieJar.clear();
    if (createdAuditIds.length > 0) {
      await prisma.auditLog.deleteMany({
        where: { id: { in: createdAuditIds } },
      });
    }
    if (createdUserIds.length > 0) {
      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
    }
  });

  it("blocks unauthenticated and CUSTOMER requests in Edge middleware", async () => {
    const unauthPageReq = new NextRequest("http://localhost:3000/admin/orders");
    const unauthPageRes = await middleware(unauthPageReq);
    expect(unauthPageRes.status).toBe(307);
    expect(unauthPageRes.headers.get("location")).toContain(
      "/admin/login?redirect=%2Fadmin%2Forders",
    );

    const unauthApiReq = new NextRequest(
      "http://localhost:3000/api/admin/products",
    );
    const unauthApiRes = await middleware(unauthApiReq);
    expect(unauthApiRes.status).toBe(401);

    const customerToken = await signSessionToken({
      userId: customerUser.id,
      email: customerUser.email,
      name: customerUser.name,
      role: "CUSTOMER",
    });

    const customerPageReq = new NextRequest("http://localhost:3000/admin", {
      headers: { cookie: `${SESSION_COOKIE_NAME}=${customerToken}` },
    });
    const customerPageRes = await middleware(customerPageReq);
    expect(customerPageRes.status).toBe(307);
    expect(customerPageRes.headers.get("location")).toContain(
      "/admin/login?error=forbidden",
    );

    const customerApiReq = new NextRequest(
      "http://localhost:3000/api/admin/orders",
      {
        headers: { cookie: `${SESSION_COOKIE_NAME}=${customerToken}` },
      },
    );
    const customerApiRes = await middleware(customerApiReq);
    expect(customerApiRes.status).toBe(403);
  });

  it("allows /admin/login publicly without session cookie", async () => {
    const loginReq = new NextRequest("http://localhost:3000/admin/login");
    const loginRes = await middleware(loginReq);
    expect(loginRes.status).toBe(200);
  });

  it("enforces DB-verified RBAC in requireAdminRole()", async () => {
    await setSessionCookieFor(null);
    await expect(requireAdminRole(["SUPER_ADMIN"])).rejects.toMatchObject({
      status: 401,
      code: "UNAUTHORIZED",
    });

    await setSessionCookieFor(customerUser);
    await expect(requireAdminRole(["ORDER_MANAGER"])).rejects.toBeInstanceOf(
      AuthError,
    );
    await expect(requireAdminRole(["ORDER_MANAGER"])).rejects.toMatchObject({
      status: 403,
      code: "FORBIDDEN",
    });

    await setSessionCookieFor(orderManager);
    const resolved = await requireAdminRole(["SUPER_ADMIN", "ORDER_MANAGER"]);
    expect(resolved.id).toBe(orderManager.id);
    expect(resolved.role).toBe("ORDER_MANAGER");
  });

  it("blocks ORDER_MANAGER from catalog, settings, and governance routes while allowing orders", async () => {
    await setSessionCookieFor(orderManager);

    const productsRes = await getAdminProducts(
      new NextRequest("http://localhost:3000/api/admin/products"),
    );
    expect(productsRes.status).toBe(403);

    const settingsRes = await getAdminSettings();
    expect(settingsRes.status).toBe(403);

    const auditRes = await getAuditLogs(
      new NextRequest("http://localhost:3000/api/admin/audit-logs"),
    );
    expect(auditRes.status).toBe(403);

    const ordersRes = await getAdminOrders(
      new NextRequest("http://localhost:3000/api/admin/orders"),
    );
    expect(ordersRes.status).toBe(200);

    const customersRes = await getAdminCustomers(
      new NextRequest("http://localhost:3000/api/admin/customers"),
    );
    expect(customersRes.status).toBe(200);
  });

  it("blocks CATALOG_MANAGER from orders, customers, settings, and audit logs while allowing catalog", async () => {
    await setSessionCookieFor(catalogManager);

    const ordersRes = await getAdminOrders(
      new NextRequest("http://localhost:3000/api/admin/orders"),
    );
    expect(ordersRes.status).toBe(403);

    const customersRes = await getAdminCustomers(
      new NextRequest("http://localhost:3000/api/admin/customers"),
    );
    expect(customersRes.status).toBe(403);

    const settingsRes = await getAdminSettings();
    expect(settingsRes.status).toBe(403);

    const productsRes = await getAdminProducts(
      new NextRequest("http://localhost:3000/api/admin/products"),
    );
    expect(productsRes.status).toBe(200);
  });

  it("grants SUPER_ADMIN access to settings and audit logs and records AuditService entries", async () => {
    await setSessionCookieFor(superAdmin);

    const uniqueAction = `TEST_RBAC_AUDIT_${Date.now()}`;
    await AuditService.record({
      actorId: superAdmin.id,
      actorEmail: superAdmin.email,
      action: uniqueAction,
      entityType: "StoreSettings",
      entityId: "default",
      summary: "Integration test audit record",
      metadata: { source: "vitest" },
    });

    const persisted = await prisma.auditLog.findFirst({
      where: { action: uniqueAction },
    });
    expect(persisted).not.toBeNull();
    if (persisted) {
      createdAuditIds.push(persisted.id);
    }

    const settingsRes = await getAdminSettings();
    expect(settingsRes.status).toBe(200);

    const auditRes = await getAuditLogs(
      new NextRequest("http://localhost:3000/api/admin/audit-logs?limit=10"),
    );
    expect(auditRes.status).toBe(200);
    const json = (await auditRes.json()) as {
      logs: Array<{ action: string }>;
    };
    expect(json.logs.some((log) => log.action === uniqueAction)).toBe(true);
  });
});
