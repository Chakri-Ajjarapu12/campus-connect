import { Router } from 'express';
import healthRoutes from './health.routes';
import authRoutes from './auth.routes';
import taskRoutes from './tasks.routes';
import applicationRoutes from './applications.routes';
import assignmentRoutes from './assignments.routes';
import submissionRoutes from './submissions.routes';
import financialRoutes from './financial.routes';

const router = Router();

// Health and readiness routes
router.use('/', healthRoutes);

// Authentication and user management
router.use('/auth', authRoutes);

// Marketplace routes
router.use('/tasks', taskRoutes);
router.use('/applications', applicationRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/submissions', submissionRoutes);

// Financial routes
router.use('/finance', financialRoutes);

export default router;
