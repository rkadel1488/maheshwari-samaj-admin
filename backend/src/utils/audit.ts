import { prisma } from './prisma';

interface AuditOptions {
  userId: string;
  action: string;
  entity: string;
  entityId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

export async function createAuditLog(options: AuditOptions): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: options.userId,
        action: options.action,
        entity: options.entity,
        entityId: options.entityId,
        details: options.details,
        ipAddress: options.ipAddress,
      },
    });
  } catch {
    // Non-fatal — audit log failures should not crash the request
    console.error('Failed to create audit log:', options);
  }
}
