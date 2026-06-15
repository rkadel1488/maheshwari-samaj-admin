import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { hashPassword } from '../utils/hash';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';
import { createAuditLog } from '../utils/audit';
import { Role } from '@prisma/client';

const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(8),
  role: z.nativeEnum(Role),
});

const updateUserSchema = createUserSchema.partial().omit({ password: true });

export async function listUsers(req: AuthRequest, res: Response): Promise<void> {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, email: true, phone: true, role: true, isActive: true, createdAt: true },
    }),
    prisma.user.count(),
  ]);

  sendPaginated(res, users, total, page, limit);
}

export async function createUser(req: AuthRequest, res: Response): Promise<void> {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) { sendError(res, 'Validation failed', 422, parsed.error.flatten().fieldErrors); return; }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) { sendError(res, 'Email already in use', 409); return; }

  const password = await hashPassword(parsed.data.password);
  const user = await prisma.user.create({
    data: { ...parsed.data, password },
    select: { id: true, name: true, email: true, role: true, phone: true, createdAt: true },
  });

  await createAuditLog({ userId: req.user!.id, action: 'CREATE', entity: 'User', entityId: user.id });
  sendSuccess(res, user, 'User created', 201);
}

export async function updateUser(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const parsed = updateUserSchema.safeParse(req.body);
  if (!parsed.success) { sendError(res, 'Validation failed', 422, parsed.error.flatten().fieldErrors); return; }

  const user = await prisma.user.update({
    where: { id },
    data: parsed.data,
    select: { id: true, name: true, email: true, role: true, phone: true, isActive: true },
  });

  await createAuditLog({ userId: req.user!.id, action: 'UPDATE', entity: 'User', entityId: id });
  sendSuccess(res, user, 'User updated');
}

export async function toggleUserStatus(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  if (id === req.user!.id) { sendError(res, 'Cannot deactivate your own account', 400); return; }

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) { sendError(res, 'User not found', 404); return; }

  const updated = await prisma.user.update({ where: { id }, data: { isActive: !user.isActive } });
  await createAuditLog({ userId: req.user!.id, action: updated.isActive ? 'ACTIVATE' : 'DEACTIVATE', entity: 'User', entityId: id });
  sendSuccess(res, { isActive: updated.isActive }, `User ${updated.isActive ? 'activated' : 'deactivated'}`);
}
