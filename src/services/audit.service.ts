import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface RecordAuditInput {
  actorId: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  metadata?: Prisma.InputJsonValue;
}

export interface AuditLogDTO {
  id: string;
  actorId: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  metadata: Prisma.JsonValue | null;
  createdAt: string;
}

export class AuditService {
  public static async record(
    input: RecordAuditInput,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    const client = tx ?? prisma;
    await client.auditLog.create({
      data: {
        actorId: input.actorId,
        actorEmail: input.actorEmail,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        summary: input.summary,
        metadata: input.metadata ?? Prisma.JsonNull,
      },
    });
  }

  public static async listRecent(limit = 50): Promise<AuditLogDTO[]> {
    const safeLimit = Math.min(Math.max(1, limit), 200);
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: safeLimit,
    });

    return logs.map((entry) => ({
      id: entry.id,
      actorId: entry.actorId,
      actorEmail: entry.actorEmail,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      summary: entry.summary,
      metadata: entry.metadata,
      createdAt: entry.createdAt.toISOString(),
    }));
  }
}
