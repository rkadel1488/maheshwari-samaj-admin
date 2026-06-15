import { Router, Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { sendSuccess } from '../utils/response';

const router = Router();

// Published announcements, news, notices — no auth required
router.get('/announcements', async (req: Request, res: Response): Promise<void> => {
  const limit = Number(req.query.limit) || 10;
  const posts = await prisma.communityPost.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { publishedAt: 'desc' },
    take: limit,
    select: { id: true, title: true, content: true, type: true, publishedAt: true, createdAt: true },
  });
  sendSuccess(res, posts);
});

// Active events — no auth required
router.get('/events', async (_req: Request, res: Response): Promise<void> => {
  const events = await prisma.event.findMany({
    where: { isActive: true },
    orderBy: { date: 'asc' },
    take: 20,
    select: { id: true, title: true, description: true, date: true, endDate: true, venue: true, time: true, category: true },
  });
  sendSuccess(res, events);
});

// Approved non-expired jobs — no auth required
router.get('/jobs', async (req: Request, res: Response): Promise<void> => {
  const limit = Number(req.query.limit) || 10;
  const jobs = await prisma.job.findMany({
    where: { status: 'APPROVED', deadline: { gte: new Date() } },
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: { id: true, title: true, company: true, location: true, employmentType: true, salaryRange: true, deadline: true, description: true, contactDetails: true, createdAt: true },
  });
  sendSuccess(res, jobs);
});

export default router;
