import { Router } from 'express';
import authRoutes from './auth.routes';
import usersRoutes from './users.routes';
import membersRoutes from './members.routes';
import bloodDonorsRoutes from './bloodDonors.routes';
import jobsRoutes from './jobs.routes';
import contentRoutes from './content.routes';
import eventsRoutes from './events.routes';
import galleryRoutes from './gallery.routes';
import matrimonyRoutes from './matrimony.routes';
import dashboardRoutes from './dashboard.routes';
import publicRoutes from './public.routes';

const router = Router();

router.use('/public', publicRoutes);
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/members', membersRoutes);
router.use('/blood-donors', bloodDonorsRoutes);
router.use('/jobs', jobsRoutes);
router.use('/content', contentRoutes);
router.use('/events', eventsRoutes);
router.use('/gallery', galleryRoutes);
router.use('/matrimony', matrimonyRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
