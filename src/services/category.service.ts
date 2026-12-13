import { prisma } from "@/lib/prisma";
import {
  categoryInputSchema,
  type CategoryInput,
} from "@/schemas/catalog.schema";
import { AuditService } from "@/services/audit.service";

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  isFeatured: boolean;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
}

export interface ServiceActor {
  id: string;
  email: string;
}

export class CategoryService {
  public static async listActiveCategories(): Promise<CategoryDTO[]> {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: {
          select: {
            products: { where: { status: "PUBLISHED" } },
          },
        },
      },
    });

    return categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      imageUrl: cat.imageUrl,
      isFeatured: cat.isFeatured,
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
      productCount: cat._count.products,
    }));
  }

  public static async listAllCategories(): Promise<CategoryDTO[]> {
    const categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    return categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      imageUrl: cat.imageUrl,
      isFeatured: cat.isFeatured,
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
      productCount: cat._count.products,
    }));
  }

  public static async getCategoryBySlug(
    slug: string,
  ): Promise<CategoryDTO | null> {
    const cat = await prisma.category.findUnique({
      where: { slug },
      include: {
        _count: {
          select: {
            products: { where: { status: "PUBLISHED" } },
          },
        },
      },
    });

    if (!cat || !cat.isActive) {
      return null;
    }

    return {
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      imageUrl: cat.imageUrl,
      isFeatured: cat.isFeatured,
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
      productCount: cat._count.products,
    };
  }

  public static async createCategory(
    rawInput: CategoryInput,
    actor: ServiceActor,
  ): Promise<CategoryDTO> {
    const data = categoryInputSchema.parse(rawInput);

    const created = await prisma.$transaction(async (tx) => {
      const cat = await tx.category.create({
        data: {
          name: data.name,
          slug: data.slug,
          description: data.description ?? null,
          imageUrl: data.imageUrl ?? null,
          isFeatured: data.isFeatured,
          sortOrder: data.sortOrder,
          isActive: data.isActive,
        },
      });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "CATEGORY_CREATED",
          entityType: "Category",
          entityId: cat.id,
          summary: `Created category ${cat.name} (${cat.slug})`,
        },
        tx,
      );

      return cat;
    });

    return {
      ...created,
      productCount: 0,
    };
  }

  public static async updateCategory(
    id: string,
    rawInput: Partial<CategoryInput>,
    actor: ServiceActor,
  ): Promise<CategoryDTO> {
    const data = categoryInputSchema.partial().parse(rawInput);

    const updated = await prisma.$transaction(async (tx) => {
      const cat = await tx.category.update({
        where: { id },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.slug !== undefined ? { slug: data.slug } : {}),
          ...(data.description !== undefined
            ? { description: data.description }
            : {}),
          ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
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
          action: "CATEGORY_UPDATED",
          entityType: "Category",
          entityId: cat.id,
          summary: `Updated category ${cat.name}`,
        },
        tx,
      );

      return cat;
    });

    return {
      id: updated.id,
      name: updated.name,
      slug: updated.slug,
      description: updated.description,
      imageUrl: updated.imageUrl,
      isFeatured: updated.isFeatured,
      sortOrder: updated.sortOrder,
      isActive: updated.isActive,
      productCount: updated._count.products,
    };
  }

  public static async deleteCategory(
    id: string,
    actor: ServiceActor,
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.category.findUniqueOrThrow({
        where: { id },
        include: { _count: { select: { products: true } } },
      });

      if (existing._count.products > 0) {
        await tx.category.update({
          where: { id },
          data: { isActive: false },
        });
      } else {
        await tx.category.delete({ where: { id } });
      }

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "CATEGORY_DELETED",
          entityType: "Category",
          entityId: id,
          summary:
            existing._count.products > 0
              ? `Deactivated category ${existing.name} (has linked products)`
              : `Deleted category ${existing.name}`,
        },
        tx,
      );
    });
  }
}
