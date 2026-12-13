import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const adminCustomerFilterSchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(["ALL", "ACTIVE", "SUSPENDED"]).default("ALL"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

export type AdminCustomerFilterInput = z.infer<typeof adminCustomerFilterSchema>;

export interface AdminCustomerDTO {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  orderCount: number;
  savedAddressCount: number;
  totalSpentPkr: number;
  lastOrderAt: string | null;
  createdAt: string;
}

export interface PaginatedAdminCustomersDTO {
  items: AdminCustomerDTO[];
  total: number;
  page: number;
  totalPages: number;
}

export class CustomerService {
  /**
   * Lists registered CUSTOMER accounts with their order counts, total non-cancelled PKR spend,
   * and latest order timestamp for Admin CMS inspection.
   */
  public static async listCustomers(
    rawFilter: Partial<AdminCustomerFilterInput> = {},
  ): Promise<PaginatedAdminCustomersDTO> {
    const filter = adminCustomerFilterSchema.parse(rawFilter);

    const where: Prisma.UserWhereInput = {
      role: "CUSTOMER",
    };

    if (filter.status === "ACTIVE") {
      where.isActive = true;
    } else if (filter.status === "SUSPENDED") {
      where.isActive = false;
    }

    if (filter.q && filter.q.length > 0) {
      const q = filter.q;
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
      ];
    }

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          isActive: true,
          createdAt: true,
          _count: {
            select: {
              orders: true,
              addresses: true,
            },
          },
        },
      }),
    ]);

    const userIds = users.map((u) => u.id);
    const orderStats =
      userIds.length > 0
        ? await prisma.order.groupBy({
            by: ["userId"],
            where: {
              userId: { in: userIds },
              status: { not: "CANCELLED" },
            },
            _sum: { totalPkr: true },
            _max: { createdAt: true },
          })
        : [];

    const statsByUserId = new Map(
      orderStats
        .filter((s): s is typeof s & { userId: string } => Boolean(s.userId))
        .map((s) => [
          s.userId,
          {
            totalSpentPkr: s._sum.totalPkr ?? 0,
            lastOrderAt: s._max.createdAt?.toISOString() ?? null,
          },
        ]),
    );

    return {
      items: users.map((u) => {
        const stats = statsByUserId.get(u.id);
        return {
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          isActive: u.isActive,
          orderCount: u._count.orders,
          savedAddressCount: u._count.addresses,
          totalSpentPkr: stats?.totalSpentPkr ?? 0,
          lastOrderAt: stats?.lastOrderAt ?? null,
          createdAt: u.createdAt.toISOString(),
        };
      }),
      total,
      page: filter.page,
      totalPages: Math.max(1, Math.ceil(total / filter.limit)),
    };
  }
}
