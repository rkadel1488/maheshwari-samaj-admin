import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';
import { sendError } from '../utils/response';

const ROLE_HIERARCHY: Record<string, number> = {
  SUPER_ADMIN: 4,
  COMMITTEE_ADMIN: 3,
  EDITOR: 2,
  VIEWER: 1,
};

export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 'Authentication required', 401);
      return;
    }

    const userLevel = ROLE_HIERARCHY[req.user.role] || 0;
    const requiredLevel = Math.min(...roles.map((r) => ROLE_HIERARCHY[r] || 99));

    if (userLevel < requiredLevel) {
      sendError(res, 'Insufficient permissions', 403);
      return;
    }

    next();
  };
}

export const requireSuperAdmin = requireRole('SUPER_ADMIN');
export const requireAdmin = requireRole('COMMITTEE_ADMIN', 'SUPER_ADMIN');
export const requireEditor = requireRole('EDITOR', 'COMMITTEE_ADMIN', 'SUPER_ADMIN');
export const requireViewer = requireRole('VIEWER', 'EDITOR', 'COMMITTEE_ADMIN', 'SUPER_ADMIN');
