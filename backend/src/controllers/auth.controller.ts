import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { hashPassword, comparePassword } from '../utils/hash';
import { signToken } from '../utils/jwt';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(8),
});

export async function login(req: Request, res: Response): Promise<void> {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'Invalid credentials format', 422);
    return;
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.isActive) {
    sendError(res, 'Invalid email or password', 401);
    return;
  }

  const valid = await comparePassword(password, user.password);
  if (!valid) {
    sendError(res, 'Invalid email or password', 401);
    return;
  }

  const token = signToken({ userId: user.id, role: user.role });
  sendSuccess(res, {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone },
  }, 'Login successful');
}

export async function getProfile(req: AuthRequest, res: Response): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
  });
  sendSuccess(res, user);
}

export async function changePassword(req: AuthRequest, res: Response): Promise<void> {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 'Validation failed', 422, parsed.error.flatten().fieldErrors);
    return;
  }

  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) { sendError(res, 'User not found', 404); return; }

  const valid = await comparePassword(parsed.data.currentPassword, user.password);
  if (!valid) { sendError(res, 'Current password is incorrect', 400); return; }

  const hashed = await hashPassword(parsed.data.newPassword);
  await prisma.user.update({ where: { id: user.id }, data: { password: hashed } });
  sendSuccess(res, null, 'Password changed successfully');
}
