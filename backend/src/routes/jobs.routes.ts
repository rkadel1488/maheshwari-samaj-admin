import { Router } from 'express';
import { listJobs, getJob, createJob, updateJob, updateJobStatus, deleteJob } from '../controllers/jobs.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireAdmin, requireViewer } from '../middleware/rbac.middleware';

const router = Router();
router.use(authenticate);

router.get('/', requireViewer, listJobs);
router.get('/:id', requireViewer, getJob);
router.post('/', requireAdmin, createJob);
router.put('/:id', requireAdmin, updateJob);
router.patch('/:id/status', requireAdmin, updateJobStatus);
router.delete('/:id', requireAdmin, deleteJob);

export default router;
