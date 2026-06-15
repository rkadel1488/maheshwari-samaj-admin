import { Router } from 'express';
import { listDonors, getDonorStats, upsertDonor, toggleAvailability } from '../controllers/bloodDonors.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireAdmin, requireViewer } from '../middleware/rbac.middleware';

const router = Router();
router.use(authenticate);

router.get('/', requireViewer, listDonors);
router.get('/stats', requireViewer, getDonorStats);
router.post('/', requireAdmin, upsertDonor);
router.patch('/:id/toggle-availability', requireAdmin, toggleAvailability);

export default router;
