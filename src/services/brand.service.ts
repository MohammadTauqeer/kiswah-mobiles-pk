import { prisma } from "@/lib/prisma";
import { brandInputSchema, type BrandInput } from "@/schemas/catalog.schema";
import { AuditService } from "@/services/audit.service";
import type { ServiceActor } from "@/services/category.service";

export interface BrandDTO {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  authenticityNote: string | null;
  isFeatured: boolean;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
}

export class BrandService {
  public static async listActiveBrands(): Promise<BrandDTO[]> {
    const brands = await prisma.brand.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: {
          select: { products: { where: { status: "PUBLISHED" } } },
        },
      },
    });

    return brands.map((brand) => ({
      id: brand.id,
      name: brand.name,
      slug: brand.slug,
      logoUrl: brand.logoUrl,
      authenticityNote: brand.authenticityNote,
      isFeatured: brand.isFeatured,
      sortOrder: brand.sortOrder,
      isActive: brand.isActive,
      productCount: brand._count.products,
    }));
  }

  public static async listAllBrands(): Promise<BrandDTO[]> {
    const brands = await prisma.brand.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: { select: { products: true } },
      },
    });

    return brands.map((brand) => ({
      id: brand.id,
      name: brand.name,
      slug: brand.slug,
      logoUrl: brand.logoUrl,
      authenticityNote: brand.authenticityNote,
      isFeatured: brand.isFeatured,
      sortOrder: brand.sortOrder,
      isActive: brand.isActive,
      productCount: brand._count.products,
    }));
  }

  public static async createBrand(
    rawInput: BrandInput,
    actor: ServiceActor,
  ): Promise<BrandDTO> {
    const data = brandInputSchema.parse(rawInput);

    const created = await prisma.$transaction(async (tx) => {
      const brand = await tx.brand.create({
        data: {
          name: data.name,
          slug: data.slug,
          logoUrl: data.logoUrl ?? null,
          authenticityNote: data.authenticityNote ?? null,
          isFeatured: data.isFeatured,
          sortOrder: data.sortOrder,
          isActive: data.isActive,
        },
      });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "BRAND_CREATED",
          entityType: "Brand",
          entityId: brand.id,
          summary: `Created brand ${brand.name}`,
        },
        tx,
      );

      return brand;
    });

    return {
      ...created,
      productCount: 0,
    };
  }

  public static async updateBrand(
    id: string,
    rawInput: Partial<BrandInput>,
    actor: ServiceActor,
  ): Promise<BrandDTO> {
    const data = brandInputSchema.partial().parse(rawInput);

    const updated = await prisma.$transaction(async (tx) => {
      const brand = await tx.brand.update({
        where: { id },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.slug !== undefined ? { slug: data.slug } : {}),
          ...(data.logoUrl !== undefined ? { logoUrl: data.logoUrl } : {}),
          ...(data.authenticityNote !== undefined
            ? { authenticityNote: data.authenticityNote }
            : {}),
          ...(data.isFeatured !== undefined
            ? { isFeatured: data.isFeatured }
            : {}),
          ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
          ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        },
        include: {
          _count: { select: { products: true } },
        },
      });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "BRAND_UPDATED",
          entityType: "Brand",
          entityId: brand.id,
          summary: `Updated brand ${brand.name}`,
        },
        tx,
      );

      return brand;
    });

    return {
      id: updated.id,
      name: updated.name,
      slug: updated.slug,
      logoUrl: updated.logoUrl,
      authenticityNote: updated.authenticityNote,
      isFeatured: updated.isFeatured,
      sortOrder: updated.sortOrder,
      isActive: updated.isActive,
      productCount: updated._count.products,
    };
  }

  public static async deleteBrand(
    id: string,
    actor: ServiceActor,
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.brand.findUniqueOrThrow({
        where: { id },
        include: { _count: { select: { products: true } } },
      });

      if (existing._count.products > 0) {
        await tx.brand.update({
          where: { id },
          data: { isActive: false },
        });
      } else {
        await tx.brand.delete({ where: { id } });
      }

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "BRAND_DELETED",
          entityType: "Brand",
          entityId: id,
          summary:
            existing._count.products > 0
              ? `Deactivated brand ${existing.name} (has linked products)`
              : `Deleted brand ${existing.name}`,
        },
        tx,
      );
    });
  }
}
