import { prisma } from "@/lib/prisma";
import { bannerInputSchema, type BannerInput } from "@/schemas/catalog.schema";
import { AuditService } from "@/services/audit.service";
import type { ServiceActor } from "@/services/category.service";

export interface HeroBannerDTO {
  id: string;
  title: string;
  subtitle: string | null;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  mobileImageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
}

export class BannerService {
  public static async listActiveBanners(): Promise<HeroBannerDTO[]> {
    return prisma.heroBanner.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        title: true,
        subtitle: true,
        ctaLabel: true,
        ctaHref: true,
        imageUrl: true,
        mobileImageUrl: true,
        sortOrder: true,
        isActive: true,
      },
    });
  }

  public static async listAllBanners(): Promise<HeroBannerDTO[]> {
    return prisma.heroBanner.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        title: true,
        subtitle: true,
        ctaLabel: true,
        ctaHref: true,
        imageUrl: true,
        mobileImageUrl: true,
        sortOrder: true,
        isActive: true,
      },
    });
  }

  public static async createBanner(
    rawInput: BannerInput,
    actor: ServiceActor,
  ): Promise<HeroBannerDTO> {
    const data = bannerInputSchema.parse(rawInput);

    return prisma.$transaction(async (tx) => {
      const banner = await tx.heroBanner.create({
        data: {
          title: data.title,
          subtitle: data.subtitle ?? null,
          ctaLabel: data.ctaLabel,
          ctaHref: data.ctaHref,
          imageUrl: data.imageUrl,
          mobileImageUrl: data.mobileImageUrl ?? null,
          sortOrder: data.sortOrder,
          isActive: data.isActive,
        },
      });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "BANNER_CREATED",
          entityType: "HeroBanner",
          entityId: banner.id,
          summary: `Created hero banner "${banner.title}"`,
        },
        tx,
      );

      return banner;
    });
  }

  public static async updateBanner(
    id: string,
    rawInput: Partial<BannerInput>,
    actor: ServiceActor,
  ): Promise<HeroBannerDTO> {
    const data = bannerInputSchema.partial().parse(rawInput);

    return prisma.$transaction(async (tx) => {
      const banner = await tx.heroBanner.update({
        where: { id },
        data: {
          ...(data.title !== undefined ? { title: data.title } : {}),
          ...(data.subtitle !== undefined ? { subtitle: data.subtitle } : {}),
          ...(data.ctaLabel !== undefined ? { ctaLabel: data.ctaLabel } : {}),
          ...(data.ctaHref !== undefined ? { ctaHref: data.ctaHref } : {}),
          ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
          ...(data.mobileImageUrl !== undefined
            ? { mobileImageUrl: data.mobileImageUrl }
            : {}),
          ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
          ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        },
      });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "BANNER_UPDATED",
          entityType: "HeroBanner",
          entityId: banner.id,
          summary: `Updated hero banner "${banner.title}"`,
        },
        tx,
      );

      return banner;
    });
  }

  public static async deleteBanner(
    id: string,
    actor: ServiceActor,
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      const banner = await tx.heroBanner.delete({ where: { id } });
      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "BANNER_DELETED",
          entityType: "HeroBanner",
          entityId: id,
          summary: `Deleted hero banner "${banner.title}"`,
        },
        tx,
      );
    });
  }
}
