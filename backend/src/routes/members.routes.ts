import { Router } from 'express';
import { listMembers, getMember, createMember, updateMember, toggleMemberStatus, exportMembers } from '../controllers/members.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireAdmin, requireViewer } from '../middleware/rbac.middleware';

const router = Router();
router.use(authenticate);

router.get('/', requireViewer, listMembers);
router.get('/export', requireAdmin, exportMembers);
router.get('/:id', requireViewer, getMember);
router.post('/', requireAdmin, createMember);
router.put('/:id', requireAdmin, updateMember);
router.patch('/:id/toggle-status', requireAdmin, toggleMemberStatus);

export default router;
