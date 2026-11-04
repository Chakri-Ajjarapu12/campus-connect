import { Router } from 'express';
import healthRoutes from './health.routes';
import authRoutes from './auth.routes';

const router = Router();

// Health and readiness routes
router.use('/', healthRoutes);

// Authentication and user management
router.use('/auth', authRoutes);

export default router;
