import { Router } from 'express';
import { UserRole } from '@campusconnect/shared';
import {
  defaultMarketplaceController,
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
  createApplicationSchema,
} from '../../controllers/marketplace.controller';
import { validateRequest } from '../../middleware/validateRequest';
import { requireAuth, requireRole } from '../../middleware/authenticate';

const router = Router();

// Categories
router.get('/categories', defaultMarketplaceController.getCategories);

// Provider tasks (must be registered before /:id)
router.get(
  '/provider/my-tasks',
  requireAuth,
  requireRole(UserRole.TASK_PROVIDER, UserRole.ADMIN),
  defaultMarketplaceController.getMyPostedTasks,
);

// Task discovery & details
router.get(
  '/',
  validateRequest({ query: taskQuerySchema }),
  defaultMarketplaceController.listTasks,
);
router.get('/:id', defaultMarketplaceController.getTaskById);

// Task management (Provider)
router.post(
  '/',
  requireAuth,
  requireRole(UserRole.TASK_PROVIDER, UserRole.ADMIN),
  validateRequest({ body: createTaskSchema }),
  defaultMarketplaceController.createTask,
);

router.put(
  '/:id',
  requireAuth,
  validateRequest({ body: updateTaskSchema }),
  defaultMarketplaceController.updateTask,
);

router.post('/:id/publish', requireAuth, defaultMarketplaceController.publishTask);
router.post('/:id/close', requireAuth, defaultMarketplaceController.closeTask);

// Applications on task
router.post(
  '/:id/apply',
  requireAuth,
  requireRole(UserRole.WORK_SEEKER, UserRole.ADMIN),
  validateRequest({ body: createApplicationSchema }),
  defaultMarketplaceController.applyForTask,
);

router.get('/:id/applicants', requireAuth, defaultMarketplaceController.getTaskApplicants);

export default router;
