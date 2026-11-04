import { Router } from 'express';
import {
  defaultMarketplaceController,
  createSubmissionSchema,
} from '../../controllers/marketplace.controller';
import { requireAuth } from '../../middleware/authenticate';
import { validateRequest } from '../../middleware/validateRequest';

const router = Router();

// My assignments (Seeker)
router.get('/my-assignments', requireAuth, defaultMarketplaceController.getMyAssignments);

// Assignment details
router.get('/:id', requireAuth, defaultMarketplaceController.getAssignmentDetails);

// Submit work on assignment
router.post(
  '/:id/submit',
  requireAuth,
  validateRequest({ body: createSubmissionSchema }),
  defaultMarketplaceController.submitWork,
);

export default router;
