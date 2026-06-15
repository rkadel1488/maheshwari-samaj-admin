import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';
import { createAuditLog } from '../utils/audit';
import { JobStatus } from '@prisma/client';

const jobSchema = z.object({
  title: z.string().min(3),
  company: z.string().min(2),
  location: z.string(),
  description: z.string().min(10),
  salaryRange: z.string().optional(),
  employmentType: z.string(),
  contactDetails: z.string(),
  deadline: z.string().datetime(),
  category: z.string().optional(),
});

export async function listJobs(req: Request, res: Response): Promise<void> {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const status = req.query.status as JobStatus | undefined;
  const search = req.query.search as string | undefined;

  const where = {
    ...(status ? { status } : {}),
    ...(search && {
      OR: [
        { title: { contains: search, mode: 'insensitive' as const } },
        { company: { contains: search, mode: 'insensitive' as const } },
      ],
    }),
  };

  const [jobs, total] = await prisma.$transaction([
    prisma.job.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' }, include: { _count: { select: { applications: true } } } }),
    prisma.job.count({ where }),
  ]);

  sendPaginated(res, jobs, total, page, limit);
}

export async function getJob(req: Request, res: Response): Promise<void> {
  const job = await prisma.job.findUnique({
    where: { id: req.params.id },
    include: { applications: { orderBy: { createdAt: 'desc' } } },
  });
  if (!job) { sendError(res, 'Job not found', 404); return; }
  sendSuccess(res, job);
}

export async function createJob(req: AuthRequest, res: Response): Promise<void> {
  const parsed = jobSchema.safeParse(req.body);
  if (!parsed.success) { sendError(res, 'Validation failed', 422, parsed.error.flatten().fieldErrors); return; }

  const job = await prisma.job.create({
    data: { ...parsed.data, deadline: new Date(parsed.data.deadline), postedBy: req.user!.id, status: 'APPROVED' },
  });

  await createAuditLog({ userId: req.user!.id, action: 'CREATE', entity: 'Job', entityId: job.id });
  sendSuccess(res, job, 'Job posted', 201);
}

export async function updateJob(req: AuthRequest, res: Response): Promise<void> {
  const parsed = jobSchema.partial().safeParse(req.body);
  if (!parsed.success) { sendError(res, 'Validation failed', 422, parsed.error.flatten().fieldErrors); return; }

  const job = await prisma.job.update({
    where: { id: req.params.id },
    data: { ...parsed.data, ...(parsed.data.deadline ? { deadline: new Date(parsed.data.deadline) } : {}) },
  });

  await createAuditLog({ userId: req.user!.id, action: 'UPDATE', entity: 'Job', entityId: job.id });
  sendSuccess(res, job);
}

export async function updateJobStatus(req: AuthRequest, res: Response): Promise<void> {
  const { status } = req.body as { status: JobStatus };
  const job = await prisma.job.update({ where: { id: req.params.id }, data: { status } });
  await createAuditLog({ userId: req.user!.id, action: `JOB_${status}`, entity: 'Job', entityId: job.id });
  sendSuccess(res, job);
}

export async function deleteJob(req: AuthRequest, res: Response): Promise<void> {
  await prisma.job.delete({ where: { id: req.params.id } });
  await createAuditLog({ userId: req.user!.id, action: 'DELETE', entity: 'Job', entityId: req.params.id });
  sendSuccess(res, null, 'Job deleted');
}
