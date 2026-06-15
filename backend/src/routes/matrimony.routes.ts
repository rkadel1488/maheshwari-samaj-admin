import { Router } from 'express';
import { listProfiles, getProfile, createProfile, updateStatus, deleteProfile } from '../controllers/matrimony.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireAdmin, requireViewer } from '../middleware/rbac.middleware';

const router = Router();
router.use(authenticate);

router.get('/', requireViewer, listProfiles);
router.get('/:id', requireViewer, getProfile);
router.post('/', requireAdmin, createProfile);
router.patch('/:id/status', requireAdmin, updateStatus);
router.delete('/:id', requireAdmin, deleteProfile);

export default router;
