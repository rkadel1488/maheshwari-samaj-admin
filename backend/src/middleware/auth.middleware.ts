import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt';
import { prisma } from '../utils/prisma';
import { sendError } from '../utils/response';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
    name: string;
  };
}

export async function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      sendError(res, 'Authentication required', 401);
      return;
    }

    const token = authHeader.slice(7);
    const payload: JwtPayload = verifyToken(token);

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, role: true, name: true, isActive: true },
    });

    if (!user || !user.isActive) {
      sendError(res, 'Account not found or deactivated', 401);
      return;
    }

    req.user = { id: user.id, role: user.role, name: user.name };
    next();
  } catch {
    sendError(res, 'Invalid or expired token', 401);
  }
}
