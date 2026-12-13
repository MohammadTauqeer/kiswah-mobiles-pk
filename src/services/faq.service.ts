import { prisma } from "@/lib/prisma";
import { faqInputSchema, type FaqInput } from "@/schemas/settings.schema";
import { AuditService } from "@/services/audit.service";
import type { ServiceActor } from "@/services/category.service";

export interface FAQEntryDTO {
  id: string;
  category: string;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
}

export class FaqService {
  public static async listPublishedFaqs(query?: string): Promise<FAQEntryDTO[]> {
    const trimmed = query?.trim();

    return prisma.fAQEntry.findMany({
      where: {
        isPublished: true,
        ...(trimmed && trimmed.length > 0
          ? {
              OR: [
                { question: { contains: trimmed, mode: "insensitive" } },
                { answer: { contains: trimmed, mode: "insensitive" } },
                { category: { contains: trimmed, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        category: true,
        question: true,
        answer: true,
        sortOrder: true,
        isPublished: true,
      },
    });
  }

  public static async listAllFaqs(): Promise<FAQEntryDTO[]> {
    return prisma.fAQEntry.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        category: true,
        question: true,
        answer: true,
        sortOrder: true,
        isPublished: true,
      },
    });
  }

  public static async createFaq(
    rawInput: FaqInput,
    actor: ServiceActor,
  ): Promise<FAQEntryDTO> {
    const data = faqInputSchema.parse(rawInput);

    return prisma.$transaction(async (tx) => {
      const faq = await tx.fAQEntry.create({ data });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "FAQ_CREATED",
          entityType: "FAQEntry",
          entityId: faq.id,
          summary: `Created FAQ "${faq.question}"`,
        },
        tx,
      );

      return faq;
    });
  }

  public static async updateFaq(
    id: string,
    rawInput: Partial<FaqInput>,
    actor: ServiceActor,
  ): Promise<FAQEntryDTO> {
    const data = faqInputSchema.partial().parse(rawInput);

    return prisma.$transaction(async (tx) => {
      const faq = await tx.fAQEntry.update({
        where: { id },
        data,
      });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "FAQ_UPDATED",
          entityType: "FAQEntry",
          entityId: faq.id,
          summary: `Updated FAQ "${faq.question}"`,
        },
        tx,
      );

      return faq;
    });
  }

  public static async deleteFaq(
    id: string,
    actor: ServiceActor,
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      const faq = await tx.fAQEntry.delete({ where: { id } });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "FAQ_DELETED",
          entityType: "FAQEntry",
          entityId: id,
          summary: `Deleted FAQ "${faq.question}"`,
        },
        tx,
      );
    });
  }
}
