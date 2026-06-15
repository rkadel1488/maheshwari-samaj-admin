import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';
import { createAuditLog } from '../utils/audit';
import { PostType, PostStatus } from '@prisma/client';

const postSchema = z.object({
  title: z.string().min(3),
  content: z.string().min(10),
  type: z.nativeEnum(PostType).default('ANNOUNCEMENT'),
  status: z.nativeEnum(PostStatus).default('DRAFT'),
  scheduledAt: z.string().datetime().optional(),
});

export async function listPosts(req: Request, res: Response): Promise<void> {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const type = req.query.type as PostType | undefined;
  const status = req.query.status as PostStatus | undefined;

  const where = {
    ...(type && { type }),
    ...(status && { status }),
  };

  const [posts, total] = await prisma.$transaction([
    prisma.communityPost.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.communityPost.count({ where }),
  ]);

  sendPaginated(res, posts, total, page, limit);
}

export async function getPost(req: Request, res: Response): Promise<void> {
  const post = await prisma.communityPost.findUnique({ where: { id: req.params.id } });
  if (!post) { sendError(res, 'Post not found', 404); return; }
  sendSuccess(res, post);
}

export async function createPost(req: AuthRequest, res: Response): Promise<void> {
  const parsed = postSchema.safeParse(req.body);
  if (!parsed.success) { sendError(res, 'Validation failed', 422, parsed.error.flatten().fieldErrors); return; }

  const post = await prisma.communityPost.create({
    data: {
      ...parsed.data,
      scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : undefined,
      publishedAt: parsed.data.status === 'PUBLISHED' ? new Date() : undefined,
    },
  });

  await createAuditLog({ userId: req.user!.id, action: 'CREATE', entity: 'CommunityPost', entityId: post.id });
  sendSuccess(res, post, 'Post created', 201);
}

export async function updatePost(req: AuthRequest, res: Response): Promise<void> {
  const parsed = postSchema.partial().safeParse(req.body);
  if (!parsed.success) { sendError(res, 'Validation failed', 422, parsed.error.flatten().fieldErrors); return; }

  const existing = await prisma.communityPost.findUnique({ where: { id: req.params.id } });
  if (!existing) { sendError(res, 'Post not found', 404); return; }

  const post = await prisma.communityPost.update({
    where: { id: req.params.id },
    data: {
      ...parsed.data,
      scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : undefined,
      publishedAt: parsed.data.status === 'PUBLISHED' && existing.status !== 'PUBLISHED' ? new Date() : undefined,
    },
  });

  await createAuditLog({ userId: req.user!.id, action: 'UPDATE', entity: 'CommunityPost', entityId: post.id });
  sendSuccess(res, post);
}

export async function deletePost(req: AuthRequest, res: Response): Promise<void> {
  await prisma.communityPost.delete({ where: { id: req.params.id } });
  await createAuditLog({ userId: req.user!.id, action: 'DELETE', entity: 'CommunityPost', entityId: req.params.id });
  sendSuccess(res, null, 'Post deleted');
}
