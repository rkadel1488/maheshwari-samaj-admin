import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';
import { BloodGroup } from '@prisma/client';

const donorSchema = z.object({
  memberId: z.string(),
  bloodGroup: z.nativeEnum(BloodGroup),
  isAvailable: z.boolean().default(true),
  lastDonated: z.string().datetime().optional(),
  notes: z.string().optional(),
});

export async function listDonors(req: Request, res: Response): Promise<void> {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const bloodGroup = req.query.bloodGroup as BloodGroup | undefined;
  const isAvailable = req.query.isAvailable !== undefined ? req.query.isAvailable === 'true' : undefined;

  const where = {
    ...(bloodGroup && { bloodGroup }),
    ...(isAvailable !== undefined && { isAvailable }),
  };

  const [donors, total] = await prisma.$transaction([
    prisma.bloodDonor.findMany({
      where,
      skip,
      take: limit,
      include: { member: { select: { id: true, name: true, phone: true, address: true, ward: true } } },
      orderBy: { member: { name: 'asc' } },
    }),
    prisma.bloodDonor.count({ where }),
  ]);

  sendPaginated(res, donors, total, page, limit);
}

export async function getDonorStats(req: Request, res: Response): Promise<void> {
  const stats = await prisma.bloodDonor.groupBy({
    by: ['bloodGroup', 'isAvailable'],
    _count: true,
  });

  const groups = Object.values(BloodGroup).map((group) => ({
    bloodGroup: group,
    total: stats.filter((s) => s.bloodGroup === group).reduce((acc, s) => acc + s._count, 0),
    available: stats.find((s) => s.bloodGroup === group && s.isAvailable)?._count || 0,
  }));

  sendSuccess(res, groups);
}

export async function upsertDonor(req: AuthRequest, res: Response): Promise<void> {
  const parsed = donorSchema.safeParse(req.body);
  if (!parsed.success) { sendError(res, 'Validation failed', 422, parsed.error.flatten().fieldErrors); return; }

  const member = await prisma.member.findUnique({ where: { id: parsed.data.memberId } });
  if (!member) { sendError(res, 'Member not found', 404); return; }

  const donor = await prisma.bloodDonor.upsert({
    where: { memberId: parsed.data.memberId },
    update: { ...parsed.data, lastDonated: parsed.data.lastDonated ? new Date(parsed.data.lastDonated) : undefined },
    create: { ...parsed.data, lastDonated: parsed.data.lastDonated ? new Date(parsed.data.lastDonated) : undefined },
    include: { member: { select: { name: true, phone: true } } },
  });

  sendSuccess(res, donor, 'Donor record saved', 201);
}

export async function toggleAvailability(req: AuthRequest, res: Response): Promise<void> {
  const donor = await prisma.bloodDonor.findFirst({ where: { id: req.params.id } });
  if (!donor) { sendError(res, 'Donor not found', 404); return; }

  const updated = await prisma.bloodDonor.update({
    where: { id: req.params.id },
    data: { isAvailable: !donor.isAvailable },
  });

  sendSuccess(res, { isAvailable: updated.isAvailable });
}
