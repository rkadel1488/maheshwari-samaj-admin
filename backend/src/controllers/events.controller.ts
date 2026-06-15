import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';
import { createAuditLog } from '../utils/audit';

const eventSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
  date: z.string().datetime(),
  endDate: z.string().datetime().optional(),
  venue: z.string().optional(),
  time: z.string().optional(),
  category: z.string().optional(),
  photo: z.string().optional(),
  isActive: z.boolean().default(true),
});

export async function listEvents(req: Request, res: Response): Promise<void> {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const upcoming = req.query.upcoming === 'true';

  const where = upcoming ? { date: { gte: new Date() }, isActive: true } : {};

  const [events, total] = await prisma.$transaction([
    prisma.event.findMany({ where, skip, take: limit, orderBy: { date: 'asc' } }),
    prisma.event.count({ where }),
  ]);

  sendPaginated(res, events, total, page, limit);
}

export async function createEvent(req: AuthRequest, res: Response): Promise<void> {
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) { sendError(res, 'Validation failed', 422, parsed.error.flatten().fieldErrors); return; }

  const event = await prisma.event.create({
    data: {
      ...parsed.data,
      date: new Date(parsed.data.date),
      endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : undefined,
    },
  });

  await createAuditLog({ userId: req.user!.id, action: 'CREATE', entity: 'Event', entityId: event.id });
  sendSuccess(res, event, 'Event created', 201);
}

export async function updateEvent(req: AuthRequest, res: Response): Promise<void> {
  const parsed = eventSchema.partial().safeParse(req.body);
  if (!parsed.success) { sendError(res, 'Validation failed', 422, parsed.error.flatten().fieldErrors); return; }

  const event = await prisma.event.update({
    where: { id: req.params.id },
    data: {
      ...parsed.data,
      ...(parsed.data.date ? { date: new Date(parsed.data.date) } : {}),
      ...(parsed.data.endDate ? { endDate: new Date(parsed.data.endDate) } : {}),
    },
  });

  await createAuditLog({ userId: req.user!.id, action: 'UPDATE', entity: 'Event', entityId: event.id });
  sendSuccess(res, event);
}

export async function deleteEvent(req: AuthRequest, res: Response): Promise<void> {
  await prisma.event.delete({ where: { id: req.params.id } });
  await createAuditLog({ userId: req.user!.id, action: 'DELETE', entity: 'Event', entityId: req.params.id });
  sendSuccess(res, null, 'Event deleted');
}
