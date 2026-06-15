import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';

const imageSchema = z.object({
  url: z.string().url(),
  publicId: z.string().optional(),
  caption: z.string().optional(),
  album: z.string().optional(),
  sortOrder: z.number().default(0),
});

export async function listImages(req: Request, res: Response): Promise<void> {
  const album = req.query.album as string | undefined;
  const images = await prisma.galleryImage.findMany({
    where: album ? { album } : {},
    orderBy: [{ album: 'asc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
  });

  const albums = [...new Set(images.map((img) => img.album).filter(Boolean))];
  sendSuccess(res, { images, albums });
}

export async function addImage(req: AuthRequest, res: Response): Promise<void> {
  const parsed = imageSchema.safeParse(req.body);
  if (!parsed.success) { sendError(res, 'Validation failed', 422, parsed.error.flatten().fieldErrors); return; }

  const image = await prisma.galleryImage.create({ data: parsed.data });
  sendSuccess(res, image, 'Image added', 201);
}

export async function updateImage(req: AuthRequest, res: Response): Promise<void> {
  const parsed = imageSchema.partial().safeParse(req.body);
  if (!parsed.success) { sendError(res, 'Validation failed', 422); return; }

  const image = await prisma.galleryImage.update({ where: { id: req.params.id }, data: parsed.data });
  sendSuccess(res, image);
}

export async function deleteImage(req: AuthRequest, res: Response): Promise<void> {
  await prisma.galleryImage.delete({ where: { id: req.params.id } });
  sendSuccess(res, null, 'Image removed');
}
