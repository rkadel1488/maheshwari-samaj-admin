import { Router } from 'express';
import { listUsers, createUser, updateUser, toggleUserStatus } from '../controllers/users.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireSuperAdmin } from '../middleware/rbac.middleware';

const router = Router();
router.use(authenticate, requireSuperAdmin);

router.get('/', listUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.patch('/:id/toggle-status', toggleUserStatus);

export default router;
