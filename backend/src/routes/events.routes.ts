import { Router } from 'express';
import { listEvents, createEvent, updateEvent, deleteEvent } from '../controllers/events.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireEditor, requireViewer } from '../middleware/rbac.middleware';

const router = Router();
router.use(authenticate);

router.get('/', requireViewer, listEvents);
router.post('/', requireEditor, createEvent);
router.put('/:id', requireEditor, updateEvent);
router.delete('/:id', requireEditor, deleteEvent);

export default router;
