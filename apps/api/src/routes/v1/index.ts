import { Router } from 'express';
import healthRoutes from './health.routes';

const router = Router();

// Health and readiness routes
router.use('/', healthRoutes);

// Future v1 modules (auth, tasks, applications, wallets, etc.) will be mounted here:
// router.use('/auth', authRoutes);
// router.use('/tasks', taskRoutes);

export default router;
