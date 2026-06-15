import { Router } from 'express';
import { getDashboardStats, getAuditLogs } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireSuperAdmin, requireViewer } from '../middleware/rbac.middleware';

const router = Router();
router.use(authenticate);

router.get('/stats', requireViewer, getDashboardStats);
router.get('/audit-logs', requireSuperAdmin, getAuditLogs);

export default router;
