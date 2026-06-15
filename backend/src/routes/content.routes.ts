import { Router } from 'express';
import { listPosts, getPost, createPost, updatePost, deletePost } from '../controllers/content.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireEditor, requireViewer } from '../middleware/rbac.middleware';

const router = Router();
router.use(authenticate);

router.get('/', requireViewer, listPosts);
router.get('/:id', requireViewer, getPost);
router.post('/', requireEditor, createPost);
router.put('/:id', requireEditor, updatePost);
router.delete('/:id', requireEditor, deletePost);

export default router;
