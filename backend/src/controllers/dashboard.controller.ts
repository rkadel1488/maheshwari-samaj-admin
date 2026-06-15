import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { sendSuccess } from '../utils/response';

export async function getDashboardStats(req: Request, res: Response): Promise<void> {
  const now = new Date();
  const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const [
    totalMembers,
    activeMembers,
    membersByType,
    totalDonors,
    availableDonors,
    donorsByGroup,
    activeJobs,
    pendingJobs,
    pendingMatrimony,
    approvedMatrimony,
    upcomingEvents,
    recentPosts,
    totalUsers,
    recentAuditLogs,
  ] = await prisma.$transaction([
    prisma.member.count(),
    prisma.member.count({ where: { isActive: true } }),
    prisma.member.groupBy({ by: ['membershipType'], _count: true }),
    prisma.bloodDonor.count(),
    prisma.bloodDonor.count({ where: { isAvailable: true } }),
    prisma.bloodDonor.groupBy({ by: ['bloodGroup', 'isAvailable'], _count: true }),
    prisma.job.count({ where: { status: 'APPROVED', deadline: { gte: now } } }),
    prisma.job.count({ where: { status: 'PENDING' } }),
    prisma.matrimonyProfile.count({ where: { status: 'PENDING' } }),
    prisma.matrimonyProfile.count({ where: { status: 'APPROVED' } }),
    prisma.event.findMany({
      where: { date: { gte: now, lte: thirtyDaysLater }, isActive: true },
      orderBy: { date: 'asc' },
      take: 5,
    }),
    prisma.communityPost.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { publishedAt: 'desc' },
      take: 5,
    }),
    prisma.user.count({ where: { isActive: true } }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { user: { select: { name: true } } },
    }),
  ]);

  sendSuccess(res, {
    members: { total: totalMembers, active: activeMembers, byType: membersByType },
    bloodDonors: { total: totalDonors, available: availableDonors, byGroup: donorsByGroup },
    jobs: { active: activeJobs, pending: pendingJobs },
    matrimony: { pending: pendingMatrimony, approved: approvedMatrimony },
    upcomingEvents,
    recentPosts,
    totalUsers,
    recentActivity: recentAuditLogs,
  });
}

export async function getAuditLogs(req: Request, res: Response): Promise<void> {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 30;
  const skip = (page - 1) * limit;

  const [logs, total] = await prisma.$transaction([
    prisma.auditLog.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.auditLog.count(),
  ]);

  res.json({ success: true, data: logs, pagination: { total, page, limit, pages: Math.ceil(total / limit) } });
}
