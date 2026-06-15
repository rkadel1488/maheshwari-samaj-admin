import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';
import { createAuditLog } from '../utils/audit';
import { generateMemberNumber } from '../utils/memberNumber';
import { MembershipType } from '@prisma/client';

const memberSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(7),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().optional(),
  ward: z.string().optional(),
  membershipType: z.nativeEnum(MembershipType).default('ORDINARY'),
  gotra: z.string().optional(),
  occupation: z.string().optional(),
  spouseName: z.string().optional(),
  children: z.array(z.string()).optional(),
  photo: z.string().optional(),
});

export async function listMembers(req: Request, res: Response): Promise<void> {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const search = req.query.search as string | undefined;
  const membershipType = req.query.membershipType as MembershipType | undefined;
  const ward = req.query.ward as string | undefined;
  const isActive = req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined;

  const where = {
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' as const } },
        { phone: { contains: search } },
        { memberNumber: { contains: search } },
      ],
    }),
    ...(membershipType && { membershipType }),
    ...(ward && { ward: { contains: ward, mode: 'insensitive' as const } }),
    ...(isActive !== undefined && { isActive }),
  };

  const [members, total] = await prisma.$transaction([
    prisma.member.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { bloodDonor: { select: { bloodGroup: true, isAvailable: true } } },
    }),
    prisma.member.count({ where }),
  ]);

  sendPaginated(res, members, total, page, limit);
}

export async function getMember(req: Request, res: Response): Promise<void> {
  const member = await prisma.member.findUnique({
    where: { id: req.params.id },
    include: {
      bloodDonor: true,
      matrimonyProfile: { select: { id: true, status: true } },
    },
  });
  if (!member) { sendError(res, 'Member not found', 404); return; }
  sendSuccess(res, member);
}

export async function createMember(req: AuthRequest, res: Response): Promise<void> {
  const parsed = memberSchema.safeParse(req.body);
  if (!parsed.success) { sendError(res, 'Validation failed', 422, parsed.error.flatten().fieldErrors); return; }

  const memberNumber = await generateMemberNumber();
  const member = await prisma.member.create({
    data: { ...parsed.data, memberNumber, email: parsed.data.email || null },
  });

  await createAuditLog({ userId: req.user!.id, action: 'CREATE', entity: 'Member', entityId: member.id });
  sendSuccess(res, member, 'Member registered successfully', 201);
}

export async function updateMember(req: AuthRequest, res: Response): Promise<void> {
  const parsed = memberSchema.partial().safeParse(req.body);
  if (!parsed.success) { sendError(res, 'Validation failed', 422, parsed.error.flatten().fieldErrors); return; }

  const member = await prisma.member.update({
    where: { id: req.params.id },
    data: { ...parsed.data, email: parsed.data.email || null },
  });

  await createAuditLog({ userId: req.user!.id, action: 'UPDATE', entity: 'Member', entityId: member.id });
  sendSuccess(res, member, 'Member updated');
}

export async function toggleMemberStatus(req: AuthRequest, res: Response): Promise<void> {
  const member = await prisma.member.findUnique({ where: { id: req.params.id } });
  if (!member) { sendError(res, 'Member not found', 404); return; }

  const updated = await prisma.member.update({
    where: { id: req.params.id },
    data: { isActive: !member.isActive },
  });

  await createAuditLog({ userId: req.user!.id, action: updated.isActive ? 'ACTIVATE' : 'DEACTIVATE', entity: 'Member', entityId: member.id });
  sendSuccess(res, { isActive: updated.isActive });
}

export async function exportMembers(req: Request, res: Response): Promise<void> {
  const members = await prisma.member.findMany({
    where: { isActive: true },
    orderBy: { memberNumber: 'asc' },
    include: { bloodDonor: { select: { bloodGroup: true } } },
  });

  const csv = [
    'Member Number,Name,Phone,Email,Address,Ward,Membership Type,Gotra,Occupation,Blood Group,Joined At',
    ...members.map((m) =>
      [
        m.memberNumber, m.name, m.phone, m.email || '', m.address || '',
        m.ward || '', m.membershipType, m.gotra || '', m.occupation || '',
        m.bloodDonor?.bloodGroup || '', m.joinedAt.toISOString().split('T')[0],
      ].join(',')
    ),
  ].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=members.csv');
  res.send(csv);
}
