import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';
import { createAuditLog } from '../utils/audit';
import { MatrimonyStatus, Gender } from '@prisma/client';

const profileSchema = z.object({
  name: z.string().min(2),
  dateOfBirth: z.string().datetime(),
  gender: z.nativeEnum(Gender),
  education: z.string(),
  profession: z.string(),
  location: z.string(),
  gotra: z.string().optional(),
  photo: z.string().optional(),
  familyBackground: z.string().optional(),
  partnerPrefs: z.object({
    ageRange: z.string().optional(),
    education: z.string().optional(),
    location: z.string().optional(),
    other: z.string().optional(),
  }).optional(),
  contactPhone: z.string(),
  contactEmail: z.string().email().optional(),
  memberId: z.string().optional(),
  expiresAt: z.string().datetime().optional(),
});

export async function listProfiles(req: Request, res: Response): Promise<void> {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const status = req.query.status as MatrimonyStatus | undefined;
  const gender = req.query.gender as Gender | undefined;

  const where = {
    ...(status ? { status } : {}),
    ...(gender ? { gender } : {}),
  };

  const [profiles, total] = await prisma.$transaction([
    prisma.matrimonyProfile.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { interests: true } } },
    }),
    prisma.matrimonyProfile.count({ where }),
  ]);

  sendPaginated(res, profiles, total, page, limit);
}

export async function getProfile(req: Request, res: Response): Promise<void> {
  const profile = await prisma.matrimonyProfile.findUnique({
    where: { id: req.params.id },
    include: { interests: { orderBy: { createdAt: 'desc' } } },
  });
  if (!profile) { sendError(res, 'Profile not found', 404); return; }
  sendSuccess(res, profile);
}

export async function createProfile(req: AuthRequest, res: Response): Promise<void> {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) { sendError(res, 'Validation failed', 422, parsed.error.flatten().fieldErrors); return; }

  const profile = await prisma.matrimonyProfile.create({
    data: {
      ...parsed.data,
      dateOfBirth: new Date(parsed.data.dateOfBirth),
      expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : undefined,
    },
  });

  await createAuditLog({ userId: req.user!.id, action: 'CREATE', entity: 'MatrimonyProfile', entityId: profile.id });
  sendSuccess(res, profile, 'Profile submitted for review', 201);
}

export async function updateStatus(req: AuthRequest, res: Response): Promise<void> {
  const { status } = req.body as { status: MatrimonyStatus };
  const profile = await prisma.matrimonyProfile.update({
    where: { id: req.params.id },
    data: { status },
  });

  await createAuditLog({ userId: req.user!.id, action: `MATRIMONY_${status}`, entity: 'MatrimonyProfile', entityId: profile.id });
  sendSuccess(res, profile, `Profile ${status.toLowerCase()}`);
}

export async function deleteProfile(req: AuthRequest, res: Response): Promise<void> {
  await prisma.matrimonyProfile.delete({ where: { id: req.params.id } });
  sendSuccess(res, null, 'Profile deleted');
}
