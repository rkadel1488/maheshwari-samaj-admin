import { Router } from 'express';
import { listImages, addImage, updateImage, deleteImage } from '../controllers/gallery.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireEditor, requireViewer } from '../middleware/rbac.middleware';

const router = Router();
router.use(authenticate);

router.get('/', requireViewer, listImages);
router.post('/', requireEditor, addImage);
router.put('/:id', requireEditor, updateImage);
router.delete('/:id', requireEditor, deleteImage);

export default router;
